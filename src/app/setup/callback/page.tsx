'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams, notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

function CallbackContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Only hide if in production AND configured
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SUPABASE_URL) {
        notFound();
    }

    const [error, setError] = useState('');
    const [processing, setProcessing] = useState(true);

    useEffect(() => {
        const handleCallback = async () => {
            try {
                const code = searchParams.get('code');
                const state = searchParams.get('state');
                const errorParam = searchParams.get('error');

                if (errorParam) {
                    throw new Error(searchParams.get('error_description') || 'OAuth authorization failed');
                }

                if (!code) {
                    throw new Error('Authorization code not found');
                }

                const clientId = localStorage.getItem('supabase_oauth_client_id');

                if (!clientId) {
                    throw new Error('OAuth configuration not found. Please restart setup.');
                }

                const redirectUri = `${window.location.origin}/setup/callback`;
                const tokenResponse = await fetch('/api/setup/oauth/token', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        code,
                        clientId,
                        redirectUri,
                    }),
                });

                if (!tokenResponse.ok) {
                    const errorData = await tokenResponse.json();
                    throw new Error(errorData.error || 'Failed to exchange authorization code');
                }

                const projectsResponse = await fetch('/api/setup/projects');
                if (!projectsResponse.ok) {
                    throw new Error('Failed to fetch projects');
                }

                const { projects } = await projectsResponse.json();
                sessionStorage.setItem('supabase_projects', JSON.stringify(projects));
                router.push('/setup?step=select-project');
            } catch (err) {
                console.error('OAuth callback error:', err);
                setError(err instanceof Error ? err.message : 'An error occurred');
                setProcessing(false);
            }
        };

        handleCallback();
    }, [searchParams, router]);

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="w-full max-w-md">
                    <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-red-400 to-rose-500 mb-2 shadow-lg shadow-red-500/30">
                            <AlertCircle className="w-7 h-7 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-1">Authorization Failed</h1>
                        <p className="text-sm text-slate-600">There was a problem connecting to Supabase</p>
                    </div>

                    <Card className="border-slate-200 shadow-xl">
                        <CardHeader className="space-y-0.5 pb-3">
                            <CardTitle className="text-lg font-semibold text-center">Connection Error</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="bg-gradient-to-br from-red-50 to-rose-50 border border-red-300 rounded-lg p-2.5">
                                <div className="flex items-start gap-2">
                                    <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                                        <AlertCircle className="h-3.5 w-3.5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm text-slate-900">Error Details</p>
                                        <p className="text-xs text-slate-700 mt-0.5">{error}</p>
                                    </div>
                                </div>
                            </div>

                            <Button
                                onClick={() => router.push('/setup')}
                                className="w-full h-9 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25"
                            >
                                Return to Setup
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
            <div className="w-full max-w-md">
                <div className="text-center mb-4">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-[#3ECF8E] mb-2 shadow-lg shadow-emerald-500/30 animate-pulse">
                        <Loader2 className="w-7 h-7 text-white animate-spin" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-1">Processing Authorization</h1>
                    <p className="text-sm text-slate-600">Connecting to your Supabase account...</p>
                </div>

                <Card className="border-slate-200 shadow-xl">
                    <CardHeader className="space-y-0.5 pb-3">
                        <CardTitle className="text-lg font-semibold text-center">Please Wait</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5">
                        <div className="flex items-center gap-3 p-2.5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg border border-emerald-200">
                            <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                                <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs font-semibold text-slate-900">Authorization Received</p>
                                <p className="text-[10px] text-slate-600">Processing OAuth callback...</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                            <Loader2 className="h-5 w-5 animate-spin text-emerald-600 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-xs font-semibold text-slate-900">Exchanging Authorization Code</p>
                                <p className="text-[10px] text-slate-600">Obtaining access token...</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                            <Loader2 className="h-5 w-5 animate-spin text-emerald-600 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-xs font-semibold text-slate-900">Fetching Your Projects</p>
                                <p className="text-[10px] text-slate-600">Loading project list...</p>
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-lg p-2.5">
                            <p className="text-[10px] text-center text-slate-600">
                                This process is secure and handled by Supabase. You'll be redirected shortly.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function OAuthCallbackPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <Card className="w-full max-w-md border-slate-200 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-lg text-center">Loading...</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-3 py-6">
                        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
                        <p className="text-xs text-slate-600">Initializing OAuth callback...</p>
                    </CardContent>
                </Card>
            </div>
        }>
            <CallbackContent />
        </Suspense>
    );
}
