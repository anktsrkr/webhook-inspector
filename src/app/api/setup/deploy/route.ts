import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { deploySchema, deployEdgeFunction } from '@/lib/supabase/management-api';
import { WEBHOOK_RELAY_FUNCTION_CODE } from '@/lib/edge-functions/webhook-relay';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { projectRef, url, anonKey } = body;

        if (!projectRef || !url || !anonKey) {
            return NextResponse.json(
                { error: 'projectRef, url, and anonKey are required' },
                { status: 400 }
            );
        }

        // Get access token from cookies
        const cookieStore = await cookies();
        const accessToken = cookieStore.get('oauth_access_token')?.value;

        if (!accessToken) {
            return NextResponse.json(
                { error: 'Not authenticated. Please complete OAuth flow first.' },
                { status: 401 }
            );
        }

        const deploymentStatus = {
            schema: { success: false, error: null as string | null },
            edgeFunction: { success: false, url: null as string | null, error: null as string | null },
            credentials: { success: false, error: null as string | null, url: null as string | null, anonKey: null as string | null },
        };

        // 1. Deploy database schema
        try {
            const schemaPath = path.join(process.cwd(), 'supabase_schema.sql');
            const schemaSQL = await fs.readFile(schemaPath, 'utf-8');
            await deploySchema(accessToken, projectRef, schemaSQL);
            deploymentStatus.schema.success = true;
        } catch (error) {
            console.error('Schema deployment failed:', error);
            deploymentStatus.schema.error = error instanceof Error ? error.message : 'Unknown error';
        }

        // 2. Deploy edge function
        try {
            console.log('Deploying Edge Function...');

            const functionUrl = await deployEdgeFunction(
                accessToken,
                projectRef,
                'webhook-relay',
                WEBHOOK_RELAY_FUNCTION_CODE
            );
            deploymentStatus.edgeFunction.success = true;
            deploymentStatus.edgeFunction.url = functionUrl;
            console.log('Edge function deployed successfully to:', functionUrl);
        } catch (error) {
            console.error('Edge function deployment failed:', error);
            deploymentStatus.edgeFunction.error = error instanceof Error ? error.message : 'Unknown error';
        }

        // 3. Save credentials to .env.local
        try {
            const envPath = path.join(process.cwd(), '.env.local');
            let envContent = '';

            // Try to read existing .env.local
            try {
                envContent = await fs.readFile(envPath, 'utf-8');
            } catch {
                // File doesn't exist, start with empty content
            }

            // Update or add environment variables
            const lines = envContent.split('\n');
            const updatedLines: string[] = [];
            let urlUpdated = false;
            let keyUpdated = false;

            for (const line of lines) {
                if (line.startsWith('NEXT_PUBLIC_SUPABASE_URL=')) {
                    updatedLines.push(`NEXT_PUBLIC_SUPABASE_URL=${url}`);
                    urlUpdated = true;
                } else if (line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')) {
                    updatedLines.push(`NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}`);
                    keyUpdated = true;
                } else if (line.trim() !== '') {
                    updatedLines.push(line);
                }
            }

            // Add variables if they weren't updated
            if (!urlUpdated) {
                updatedLines.push(`NEXT_PUBLIC_SUPABASE_URL=${url}`);
            }
            if (!keyUpdated) {
                updatedLines.push(`NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}`);
            }

            // Write back to file
            await fs.writeFile(envPath, updatedLines.join('\n') + '\n', 'utf-8');
            deploymentStatus.credentials.success = true;
            deploymentStatus.credentials.url = url;
            deploymentStatus.credentials.anonKey = anonKey;
        } catch (error) {
            console.error('Credentials save failed:', error);
            deploymentStatus.credentials.error = error instanceof Error ? error.message : 'Unknown error';
            // Even if save fails (e.g. in Vercel), return the credentials so user can set them manually
            deploymentStatus.credentials.url = url;
            deploymentStatus.credentials.anonKey = anonKey;
        }

        // Clean up OAuth session
        cookieStore.delete('oauth_access_token');

        return NextResponse.json({
            success: true,
            deploymentStatus,
        });
    } catch (error) {
        console.error('Deployment error:', error);
        return NextResponse.json(
            { error: 'Failed to complete deployment' },
            { status: 500 }
        );
    }
}
