import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
    try {
        // Check if running on Vercel (read-only filesystem)
        if (process.env.VERCEL) {
            return NextResponse.json(
                { error: 'Configuration must be set through Vercel environment variables' },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { url, key } = body;

        // Validate inputs
        if (!url || !key) {
            return NextResponse.json(
                { error: 'URL and Key are required' },
                { status: 400 }
            );
        }

        // Validate URL format
        try {
            new URL(url);
        } catch {
            return NextResponse.json(
                { error: 'Invalid URL format' },
                { status: 400 }
            );
        }

        // Create .env.local content
        const envContent = `NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${key}\n`;

        // Write to .env.local in project root
        const envPath = join(process.cwd(), '.env.local');
        await writeFile(envPath, envContent, 'utf-8');

        return NextResponse.json({
            success: true,
            message: 'Configuration saved successfully'
        });
    } catch (error) {
        console.error('Setup error:', error);
        return NextResponse.json(
            { error: 'Failed to save configuration' },
            { status: 500 }
        );
    }
}
