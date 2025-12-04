import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getProjects } from '@/lib/supabase/management-api';

export async function GET(request: NextRequest) {
    try {
        // Get access token from cookies
        const cookieStore = await cookies();
        const accessToken = cookieStore.get('oauth_access_token')?.value;

        if (!accessToken) {
            return NextResponse.json(
                { error: 'Not authenticated. Please complete OAuth flow first.' },
                { status: 401 }
            );
        }

        // Fetch projects from Management API
        const projects = await getProjects(accessToken);

        return NextResponse.json({ projects });
    } catch (error) {
        console.error('Fetch projects error:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to fetch projects' },
            { status: 500 }
        );
    }
}
