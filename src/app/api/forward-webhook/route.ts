import { NextRequest, NextResponse } from 'next/server';
import https from 'https';
import http from 'http';

interface ForwardConfig {
    method?: boolean;
    headers?: boolean;
    body?: boolean;
    query_params?: boolean;
    append_path?: boolean;
}

interface ForwardRequest {
    targetUrl: string;
    requestData: {
        method: string;
        headers: Record<string, string>;
        body: string | null;
        query_params: Record<string, string>;
        path?: string;
    };
    config: ForwardConfig;
}

export async function POST(request: NextRequest) {
    try {
        const { targetUrl, requestData, config }: ForwardRequest = await request.json();

        console.log('📤 [FORWARD-API] Received forward request:', {
            targetUrl,
            method: requestData.method,
            config,
            hasBody: !!requestData.body,
            hasPath: !!requestData.path
        })

        if (!targetUrl) {
            return NextResponse.json(
                { error: 'targetUrl is required' },
                { status: 400 }
            );
        }

        // Parse the target URL
        const url = new URL(targetUrl);

        // Append path if enabled and path exists
        if (config.append_path && requestData.path) {
            url.pathname = url.pathname.replace(/\/$/, '') + requestData.path;
        }

        // Merge query params if enabled
        if (config.query_params && requestData.query_params) {
            Object.entries(requestData.query_params).forEach(([key, value]) => {
                url.searchParams.set(key, value);
            });
        }

        // Prepare headers
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (config.headers && requestData.headers) {
            Object.entries(requestData.headers).forEach(([key, value]) => {
                // Skip certain headers that shouldn't be forwarded
                if (!['host', 'connection', 'content-length'].includes(key.toLowerCase())) {
                    headers[key] = value;
                }
            });
        }

        // Prepare the fetch options
        const fetchOptions: RequestInit = {
            method: config.method !== false ? requestData.method : 'POST',
            headers,
        };

        // Add body if enabled and present
        if (config.body !== false && requestData.body && requestData.method !== 'GET' && requestData.method !== 'HEAD') {
            fetchOptions.body = requestData.body;
        }

        console.log('📤 [FORWARD-API] Forwarding to:', {
            finalUrl: url.toString(),
            method: fetchOptions.method,
            headersCount: Object.keys(headers).length,
            hasBody: !!fetchOptions.body
        })


        // Forward the request using native Node.js http/https modules
        // This is required because Next.js fetch doesn't support agents properly for self-signed certs
        const responseData = await new Promise<{ body: string, status: number, statusText: string, ok: boolean }>((resolve, reject) => {
            const isHttps = url.protocol === 'https:';
            const requestModule = isHttps ? https : http;

            const options: https.RequestOptions = {
                method: fetchOptions.method,
                headers: fetchOptions.headers as http.OutgoingHttpHeaders,
                // @ts-ignore
                rejectUnauthorized: false // Allow self-signed certs
            };

            const req = requestModule.request(url, options, (res) => {
                let data = '';
                res.on('data', (chunk) => {
                    data += chunk;
                });
                res.on('end', () => {
                    resolve({
                        body: data,
                        status: res.statusCode || 200,
                        statusText: res.statusMessage || 'OK',
                        ok: (res.statusCode || 200) >= 200 && (res.statusCode || 200) < 300
                    });
                });
            });

            req.on('error', (e) => {
                reject(e);
            });

            if (fetchOptions.body) {
                req.write(fetchOptions.body);
            }
            req.end();
        });

        console.log('📤 [FORWARD-API] Response received:', {
            status: responseData.status,
            statusText: responseData.statusText,
            ok: responseData.ok
        })

        return NextResponse.json({
            success: responseData.ok,
            status: responseData.status,
            statusText: responseData.statusText,
            body: responseData.body,
        });
    } catch (error) {
        console.error('Forward webhook error:', error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to forward webhook',
            },
            { status: 500 }
        );
    }
}
