import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Skip proxy for static assets and Next.js internals
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api/setup') ||
        pathname === '/favicon.ico' ||
        pathname === '/setup' ||
        pathname.startsWith('/setup/callback')
    ) {
        return NextResponse.next();
    }

    // Check if environment variables are configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // Redirect to setup if credentials are missing
    if (!supabaseUrl || !supabaseKey) {
        const setupUrl = new URL('/setup', request.url);
        return NextResponse.redirect(setupUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
};
