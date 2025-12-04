'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ExternalLink, Loader2, CheckCircle2, AlertCircle, Database, Zap, ArrowRight } from 'lucide-react';
import ProjectSelector from '@/components/ProjectSelector';

type SetupStep = 'oauth-config' | 'connect' | 'select-project' | 'deploy' | 'complete';

interface Project {
    id: string;
    ref: string;
    name: string;
    organization_id: string;
    region: string;
    status: string;
}

interface DeploymentResult {
    success: boolean;
    error?: string;
    url?: string;
    anonKey?: string;
}

interface DeploymentStatus {
    schema: DeploymentResult;
    edgeFunction: DeploymentResult;
    credentials: DeploymentResult;
}

function SetupContent() {
    const searchParams = useSearchParams();

    // Only hide if in production AND configured
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SUPABASE_URL) {
        notFound();
    }

    const [step, setStep] = useState<SetupStep>('oauth-config');
    const [clientId, setClientId] = useState('');
    const [clientSecret, setClientSecret] = useState('');
    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProject, setSelectedProject] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [deploymentStatus, setDeploymentStatus] = useState<DeploymentStatus | null>(null);

    useEffect(() => {
        const savedClientId = localStorage.getItem('supabase_oauth_client_id');

        if (savedClientId) {
            setClientId(savedClientId);

            const stepParam = searchParams.get('step');
            if (stepParam === 'select-project') {
                const savedProjects = sessionStorage.getItem('supabase_projects');
                if (savedProjects) {
                    setProjects(JSON.parse(savedProjects));
                    setStep('select-project');
                    sessionStorage.removeItem('supabase_projects');
                }
            } else {
                setStep('connect');
            }
        }
    }, [searchParams]);

    const handleOAuthConfig = () => {
        if (!clientId || !clientSecret) {
            setError('Please enter both Client ID and Client Secret');
            return;
        }

        localStorage.setItem('supabase_oauth_client_id', clientId);
        // Client secret will be passed to the API which stores it in HttpOnly cookie

        setError('');
        setStep('connect');
    };

    const handleConnectSupabase = async () => {
        setLoading(true);
        setError('');

        try {
            const redirectUri = `${window.location.origin}/setup/callback`;

            const response = await fetch('/api/setup/oauth/authorize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ clientId, clientSecret, redirectUri }),
            });

            if (!response.ok) {
                throw new Error('Failed to initiate OAuth flow');
            }

            const { authUrl } = await response.json();
            window.location.href = authUrl;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to connect');
            setLoading(false);
        }
    };

    const handleProjectSelect = async (projectRef: string) => {
        setSelectedProject(projectRef);
    };

    const handleDeploy = async () => {
        if (!selectedProject) {
            setError('Please select a project');
            return;
        }

        setLoading(true);
        setError('');
        setStep('deploy');

        try {
            const credResponse = await fetch('/api/setup/project-credentials', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectRef: selectedProject }),
            });

            if (!credResponse.ok) {
                throw new Error('Failed to fetch project credentials');
            }

            const { url, anonKey } = await credResponse.json();

            const deployResponse = await fetch('/api/setup/deploy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectRef: selectedProject, url, anonKey }),
            });

            if (!deployResponse.ok) {
                throw new Error('Failed to deploy');
            }

            const result = await deployResponse.json();
            setDeploymentStatus(result.deploymentStatus);

            if (result.deploymentStatus?.edgeFunction?.success && result.deploymentStatus.edgeFunction.url) {
                localStorage.setItem('edge_relay_url', result.deploymentStatus.edgeFunction.url);
            }

            setStep('complete');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Deployment failed');
            setStep('select-project');
        } finally {
            setLoading(false);
        }
    };

    if (step === 'oauth-config') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="w-full max-w-2xl">
                    <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#3ECF8E] mb-2 shadow-lg shadow-emerald-500/20">
                            <Database className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-1">Connect to Supabase</h1>
                        <p className="text-sm text-slate-600">Setup webhook inspection for your Supabase project</p>
                    </div>

                    <Card className="border-slate-200 shadow-xl">
                        <CardHeader className="space-y-0.5 pb-3">
                            <CardTitle className="text-lg font-semibold">OAuth Configuration</CardTitle>
                            <CardDescription className="text-xs text-slate-600">
                                Create an OAuth app in your Supabase dashboard
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg p-3">
                                <div className="flex items-start gap-2 mb-2">
                                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                                        <span className="text-white text-[10px] font-bold">1</span>
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm text-slate-900 mb-1.5">Create OAuth App</p>
                                        <div className="space-y-1 text-xs text-slate-700">
                                            <div className="flex items-start gap-1.5">
                                                <span className="text-emerald-600">•</span>
                                                <span>Go to Supabase org settings → OAuth Apps → Add application</span>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-start gap-1.5">
                                                    <span className="text-emerald-600">•</span>
                                                    <span>Set redirect URI:</span>
                                                </div>
                                                <code className="ml-3 bg-white border border-emerald-200 px-2 py-1 rounded text-[10px] font-mono text-slate-800 block break-all">
                                                    {typeof window !== 'undefined' ? window.location.origin : ''}/setup/callback
                                                </code>
                                            </div>
                                            <div className="flex items-start gap-1.5">
                                                <span className="text-emerald-600">•</span>
                                                <span>Copy Client ID and Secret</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <Button
                                    onClick={() => window.open('https://supabase.com/dashboard/org/_/apps', '_blank')}
                                    variant="outline"
                                    size="sm"
                                    className="w-full bg-white hover:bg-slate-50 border-emerald-300 text-slate-900 h-8 text-xs"
                                >
                                    <ExternalLink className="h-3 w-3 mr-1.5" />
                                    Open Supabase OAuth Settings
                                </Button>
                            </div>

                            <div className="space-y-2.5">
                                <div className="space-y-1.5">
                                    <Label htmlFor="clientId" className="text-xs font-semibold text-slate-900">
                                        OAuth Client ID
                                    </Label>
                                    <Input
                                        id="clientId"
                                        type="text"
                                        placeholder="Enter your OAuth Client ID"
                                        value={clientId}
                                        onChange={(e) => setClientId(e.target.value)}
                                        className="h-9 text-sm border-slate-300 focus:border-emerald-400 focus:ring-emerald-400"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="clientSecret" className="text-xs font-semibold text-slate-900">
                                        OAuth Client Secret
                                    </Label>
                                    <Input
                                        id="clientSecret"
                                        type="password"
                                        placeholder="Enter your OAuth Client Secret"
                                        value={clientSecret}
                                        onChange={(e) => setClientSecret(e.target.value)}
                                        className="h-9 text-sm border-slate-300 focus:border-emerald-400 focus:ring-emerald-400"
                                        required
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-xs text-red-800">{error}</p>
                                </div>
                            )}

                            <Button
                                onClick={handleOAuthConfig}
                                className="w-full h-9 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25"
                            >
                                Continue
                                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (step === 'connect') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="w-full max-w-md">
                    <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#3ECF8E] mb-2 shadow-lg shadow-emerald-500/20">
                            <Zap className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-1">Authorize Connection</h1>
                        <p className="text-sm text-slate-600">Grant access to your Supabase account</p>
                    </div>

                    <Card className="border-slate-200 shadow-xl">
                        <CardHeader className="space-y-0.5 pb-3">
                            <CardTitle className="text-lg font-semibold">Connect Your Account</CardTitle>
                            <CardDescription className="text-xs text-slate-600">
                                Authorize Webhook Inspector to manage your projects
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg p-2.5">
                                <div className="flex items-start gap-2">
                                    <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm text-slate-900">OAuth App Configured</p>
                                        <p className="text-[10px] text-slate-600 break-all mt-0.5">
                                            Client ID: <code className="bg-white px-1 py-0.5 rounded text-emerald-700 font-mono">{clientId.substring(0, 20)}...</code>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-slate-900">This app will be able to:</p>
                                <div className="space-y-1.5">
                                    <div className="flex items-start gap-2 text-xs text-slate-700">
                                        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="text-emerald-700 text-[10px]">✓</span>
                                        </div>
                                        <span>View your Supabase projects</span>
                                    </div>
                                    <div className="flex items-start gap-2 text-xs text-slate-700">
                                        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="text-emerald-700 text-[10px]">✓</span>
                                        </div>
                                        <span>Deploy database schema</span>
                                    </div>
                                    <div className="flex items-start gap-2 text-xs text-slate-700">
                                        <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="text-emerald-700 text-[10px]">✓</span>
                                        </div>
                                        <span>Deploy edge functions</span>
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-xs text-red-800">{error}</p>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Button
                                    onClick={handleConnectSupabase}
                                    className="w-full h-9 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                            Connecting...
                                        </>
                                    ) : (
                                        <>
                                            Connect to Supabase
                                            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                        </>
                                    )}
                                </Button>

                                <Button
                                    onClick={() => {
                                        localStorage.removeItem('supabase_oauth_client_id');
                                        setStep('oauth-config');
                                    }}
                                    variant="ghost"
                                    size="sm"
                                    className="w-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 h-8 text-xs"
                                >
                                    Change OAuth App
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (step === 'select-project') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="w-full max-w-4xl">
                    <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#3ECF8E] mb-2 shadow-lg shadow-emerald-500/20">
                            <Database className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-1">Select Project</h1>
                        <p className="text-sm text-slate-600">Choose which Supabase project to configure</p>
                    </div>

                    <Card className="border-slate-200 shadow-xl">
                        <CardHeader className="space-y-0.5 pb-3">
                            <CardTitle className="text-lg font-semibold">Your Supabase Projects</CardTitle>
                            <CardDescription className="text-xs text-slate-600">
                                Select the project where you want to deploy webhook inspection
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <ProjectSelector
                                projects={projects}
                                selectedProject={selectedProject}
                                onSelect={handleProjectSelect}
                                loading={loading}
                            />

                            {error && (
                                <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                                    <p className="text-xs text-red-800">{error}</p>
                                </div>
                            )}

                            <Button
                                onClick={handleDeploy}
                                className="w-full h-9 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25"
                                disabled={!selectedProject || loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                        Deploying...
                                    </>
                                ) : (
                                    <>
                                        Deploy & Configure
                                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (step === 'deploy') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="w-full max-w-md">
                    <div className="text-center mb-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#3ECF8E] mb-2 shadow-lg shadow-emerald-500/20 animate-pulse">
                            <Loader2 className="w-6 h-6 text-white animate-spin" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-1">Deployment in Progress</h1>
                        <p className="text-sm text-slate-600">Setting up your webhook inspector...</p>
                    </div>

                    <Card className="border-slate-200 shadow-xl">
                        <CardHeader className="space-y-0.5 pb-3">
                            <CardTitle className="text-lg font-semibold">Configuring Your Project</CardTitle>
                            <CardDescription className="text-xs text-slate-600">
                                This will only take a moment
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2.5">
                            <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border border-slate-200">
                                <Loader2 className="h-5 w-5 animate-spin text-emerald-600 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-xs font-medium text-slate-900">Deploying database schema</p>
                                    <p className="text-[10px] text-slate-500">Creating tables and triggers...</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border border-slate-200">
                                <Loader2 className="h-5 w-5 animate-spin text-emerald-600 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-xs font-medium text-slate-900">Deploying webhook relay function</p>
                                    <p className="text-[10px] text-slate-500">Setting up Edge Function...</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-lg border border-slate-200">
                                <Loader2 className="h-5 w-5 animate-spin text-emerald-600 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-xs font-medium text-slate-900">Saving credentials</p>
                                    <p className="text-[10px] text-slate-500">Configuring environment...</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (step === 'complete') {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="w-full max-w-3xl">
                    <div className="text-center mb-3">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 mb-2 shadow-lg shadow-emerald-500/30">
                            <CheckCircle2 className="w-7 h-7 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 mb-0.5">Setup Complete! 🎉</h1>
                        <p className="text-sm text-slate-600">Your webhook inspector is ready to use</p>
                    </div>

                    <Card className="border-slate-200 shadow-xl">
                        <CardHeader className="space-y-0.5 pb-2">
                            <CardTitle className="text-lg font-semibold">Deployment Status</CardTitle>
                            <CardDescription className="text-xs text-slate-600">
                                Review what was configured
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2.5">
                            {deploymentStatus && (
                                <div className="space-y-2">
                                    <div className={`p-2.5 rounded-lg border ${deploymentStatus.schema.success
                                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300'
                                        : 'bg-gradient-to-br from-red-50 to-rose-50 border-red-300'
                                        }`}>
                                        <div className="flex items-start gap-2">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${deploymentStatus.schema.success ? 'bg-emerald-500' : 'bg-red-500'
                                                }`}>
                                                {deploymentStatus.schema.success ? (
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                                                ) : (
                                                    <AlertCircle className="h-3.5 w-3.5 text-white" />
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-sm text-slate-900">Database Schema</p>
                                                <p className="text-xs text-slate-700">
                                                    {deploymentStatus.schema.success
                                                        ? 'Successfully deployed'
                                                        : `Failed: ${deploymentStatus.schema.error}`}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`p-2.5 rounded-lg border ${deploymentStatus.edgeFunction.success
                                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300'
                                        : 'bg-gradient-to-br from-red-50 to-rose-50 border-red-300'
                                        }`}>
                                        <div className="flex items-start gap-2">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${deploymentStatus.edgeFunction.success ? 'bg-emerald-500' : 'bg-red-500'
                                                }`}>
                                                {deploymentStatus.edgeFunction.success ? (
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                                                ) : (
                                                    <AlertCircle className="h-3.5 w-3.5 text-white" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-sm text-slate-900">Webhook Relay Function</p>
                                                {deploymentStatus.edgeFunction.success ? (
                                                    <div className="space-y-1">
                                                        <p className="text-xs text-slate-700">Successfully deployed</p>
                                                        <code className="text-[10px] bg-white border border-emerald-200 px-2 py-1 rounded font-mono text-slate-800 block break-all">
                                                            {deploymentStatus.edgeFunction.url}
                                                        </code>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-slate-700">
                                                        Failed: {deploymentStatus.edgeFunction.error}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`p-2.5 rounded-lg border ${deploymentStatus.credentials.success
                                        ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300'
                                        : 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-300'
                                        }`}>
                                        <div className="flex items-start gap-2">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${deploymentStatus.credentials.success ? 'bg-emerald-500' : 'bg-amber-500'
                                                }`}>
                                                {deploymentStatus.credentials.success ? (
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                                                ) : (
                                                    <AlertCircle className="h-3.5 w-3.5 text-white" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-sm text-slate-900">Environment Configuration</p>
                                                <div className="space-y-2 mt-1">
                                                    <p className="text-xs text-slate-700">
                                                        {deploymentStatus.credentials.success
                                                            ? 'Credentials saved to .env.local'
                                                            : 'Please copy these credentials to your Vercel environment variables'}
                                                    </p>

                                                    {(deploymentStatus.credentials.url || deploymentStatus.credentials.anonKey) && (
                                                        <div className="space-y-2 pt-1">
                                                            {!deploymentStatus.credentials.success && (
                                                                <p className="text-[10px] text-amber-700 font-medium mb-2">
                                                                    ⚠ Copy these to your Vercel Environment Variables
                                                                </p>
                                                            )}
                                                            <div className="space-y-1.5">
                                                                <Label className="text-[10px] uppercase text-slate-500 font-bold">NEXT_PUBLIC_SUPABASE_URL</Label>
                                                                <code className="text-[10px] bg-white border border-slate-200 px-2 py-1.5 rounded font-mono text-slate-800 block break-all select-all cursor-pointer hover:bg-slate-50">
                                                                    {deploymentStatus.credentials.url}
                                                                </code>
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <Label className="text-[10px] uppercase text-slate-500 font-bold">NEXT_PUBLIC_SUPABASE_ANON_KEY</Label>
                                                                <code className="text-[10px] bg-white border border-slate-200 px-2 py-1.5 rounded font-mono text-slate-800 block break-all select-all cursor-pointer hover:bg-slate-50">
                                                                    {deploymentStatus.credentials.anonKey}
                                                                </code>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {deploymentStatus && deploymentStatus.credentials.success && (
                                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-300 rounded-lg p-2.5">
                                    <div className="flex items-start gap-2">
                                        <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0">
                                            <span className="text-white text-sm">⚠</span>
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-sm text-slate-900">Restart Required</p>
                                            <p className="text-xs text-slate-700 mb-1.5">
                                                Restart your dev server for changes to take effect
                                            </p>
                                            <code className="text-[10px] bg-white border border-amber-200 px-2 py-1 rounded font-mono text-slate-800 block">
                                                npm run dev
                                            </code>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <Button
                                onClick={() => window.location.href = '/'}
                                className="w-full h-9 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white text-sm font-semibold shadow-lg shadow-emerald-500/25"
                            >
                                Go to Dashboard
                                <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return null;
}

export default function SetupPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100">
                <Card className="w-full max-w-md border-slate-200 shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-lg">Loading...</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-3 py-6">
                        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
                    </CardContent>
                </Card>
            </div>
        }>
            <SetupContent />
        </Suspense>
    );
}
