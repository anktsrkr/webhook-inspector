import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getProjectCredentials } from '@/lib/supabase/management-api';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { projectRef } = body;

        if (!projectRef) {
            return NextResponse.json(
                { error: 'projectRef is required' },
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

        // Fetch project credentials from Management API
        const credentials = await getProjectCredentials(accessToken, projectRef);

        return NextResponse.json(credentials);
    } catch (error) {
        console.error('Fetch project credentials error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to fetch project credentials' },
            { status: 500 }
        );
    }
}
