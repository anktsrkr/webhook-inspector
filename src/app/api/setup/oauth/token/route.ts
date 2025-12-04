import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { code, clientId, redirectUri } = body;

        if (!code || !clientId || !redirectUri) {
            return NextResponse.json(
                { error: 'code, clientId, and redirectUri are required' },
                { status: 400 }
            );
        }

        // Get code verifier and client secret from cookies
        const cookieStore = await cookies();
        const codeVerifier = cookieStore.get('oauth_code_verifier')?.value;
        const clientSecret = cookieStore.get('oauth_client_secret')?.value;

        if (!codeVerifier) {
            return NextResponse.json(
                { error: 'Code verifier not found. Please restart the OAuth flow.' },
                { status: 400 }
            );
        }

        if (!clientSecret) {
            return NextResponse.json(
                { error: 'Client secret not found. Please restart the OAuth flow.' },
                { status: 400 }
            );
        }

        // Exchange authorization code for access token
        // Supabase requires Basic Auth for client credentials and x-www-form-urlencoded body
        const authHeader = `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`;

        const tokenResponse = await fetch('https://api.supabase.com/v1/oauth/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': authHeader,
            },
            body: new URLSearchParams({
                grant_type: 'authorization_code',
                code,
                redirect_uri: redirectUri,
                code_verifier: codeVerifier,
            }).toString(),
        });

        if (!tokenResponse.ok) {
            const error = await tokenResponse.json();
            console.error('Token exchange failed:', error);
            return NextResponse.json(
                { error: error.message || 'Failed to exchange authorization code' },
                { status: tokenResponse.status }
            );
        }

        const tokens = await tokenResponse.json();

        // Store access token in a cookie (temporary, only for setup)
        cookieStore.set('oauth_access_token', tokens.access_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 3600, // 1 hour
            path: '/',
        });

        // Clean up PKCE and OAuth cookies
        cookieStore.delete('oauth_code_verifier');
        cookieStore.delete('oauth_state');
        cookieStore.delete('oauth_client_secret');

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('OAuth token error:', error);
        return NextResponse.json(
            { error: 'Failed to exchange authorization code' },
            { status: 500 }
        );
    }
}
