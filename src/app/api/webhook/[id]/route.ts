import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Helper to get client IP address
function getClientIp(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for')
    const realIp = request.headers.get('x-real-ip')

    if (forwarded) {
        return forwarded.split(',')[0].trim()
    }

    if (realIp) {
        return realIp
    }

    return 'unknown'
}

// Helper to parse headers into a plain object
function parseHeaders(headers: Headers): Record<string, string> {
    const headerObj: Record<string, string> = {}
    headers.forEach((value, key) => {
        headerObj[key] = value
    })
    return headerObj
}

// Helper to parse query parameters
function parseQueryParams(url: string): Record<string, string> {
    const params: Record<string, string> = {}
    const searchParams = new URL(url).searchParams

    searchParams.forEach((value, key) => {
        params[key] = value
    })

    return params
}

// Handle all HTTP methods
async function handleRequest(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: webhookId } = await params
        const supabase = await createClient()

        // Verify webhook exists and get forward configuration
        const { data: webhook, error: webhookError } = await supabase
            .from('webhooks')
            .select('id, forward_url, forward_config')
            .eq('id', webhookId)
            .single()

        if (webhookError || !webhook) {
            return NextResponse.json(
                { error: 'Webhook not found' },
                { status: 404 }
            )
        }

        // Parse request data
        const method = request.method
        const headers = parseHeaders(request.headers)
        const queryParams = parseQueryParams(request.url)
        const ipAddress = getClientIp(request)
        const path = new URL(request.url).pathname.replace(`/api/webhook/${webhookId}`, '') || undefined

        // Get body
        let body: string | null = null
        let bodySize = 0

        try {
            const contentType = request.headers.get('content-type') || ''

            if (method !== 'GET' && method !== 'HEAD') {
                const text = await request.text()
                body = text
                bodySize = new TextEncoder().encode(text).length
            }
        } catch (error) {
            console.error('Error reading body:', error)
        }

        // Calculate total size (headers + body)
        const headersSize = new TextEncoder().encode(JSON.stringify(headers)).length
        const totalSize = headersSize + bodySize

        // Insert request into database
        const { error: insertError } = await supabase
            .from('requests')
            .insert({
                webhook_id: webhookId,
                method,
                headers,
                body,
                query_params: queryParams,
                ip_address: ipAddress,
                size: totalSize,
                path,
                forwarded: !!webhook.forward_url // Mark as forwarded if we plan to forward it server-side
            })

        if (insertError) {
            console.error('Error inserting request:', insertError)
            return NextResponse.json(
                { error: 'Failed to save request' },
                { status: 500 }
            )
        }

        // Update webhook's last_request_at
        await supabase
            .from('webhooks')
            .update({ last_request_at: new Date().toISOString() })
            .eq('id', webhookId)

        // Forward request if configured (server-side)
        if (webhook.forward_url) {
            try {
                const forwardPayload = {
                    targetUrl: webhook.forward_url,
                    requestData: {
                        method,
                        headers,
                        body,
                        query_params: queryParams,
                        path,
                    },
                    config: webhook.forward_config || {},
                }



                const forwardResponse = await fetch(`${request.nextUrl.origin}/api/forward-webhook`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(forwardPayload),
                })



                const forwardResult = await forwardResponse.json()

            } catch (forwardError) {
                console.error('❌ [FORWARD] Error:', forwardError)
                // Don't fail the main request if forwarding fails
            }
        }

        return NextResponse.json(
            {
                success: true,
                message: 'Request captured successfully',
                webhook_id: webhookId,
                forwarded: !!webhook.forward_url
            },
            { status: 200 }
        )
    } catch (error) {
        console.error('Unexpected error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

// Export all HTTP methods
export const GET = handleRequest
export const POST = handleRequest
export const PUT = handleRequest
export const DELETE = handleRequest
export const PATCH = handleRequest
export const HEAD = handleRequest
export const OPTIONS = handleRequest
