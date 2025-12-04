'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Loader2,
  Webhook,
  Zap,
  ArrowRight,
  Globe,
  CheckCircle2,
  List,
  Database,
  Github,
  ExternalLink
} from 'lucide-react';
import { getUserId } from '@/lib/user-id';

export default function HomePage() {
  const [isCreatingDirect, setIsCreatingDirect] = useState(false);
  const [isCreatingRelay, setIsCreatingRelay] = useState(false);
  const router = useRouter();

  const createWebhook = async () => {
    setIsCreatingDirect(true);
    try {
      const userId = getUserId();

      const response = await fetch('/api/webhooks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error('Failed to create webhook');
      }

      const { webhook } = await response.json();
      localStorage.setItem('currentWebhookId', webhook.id);
      router.push(`/webhook/${webhook.id}`);
    } catch (error) {
      console.error('Error creating webhook:', error);
      alert('Failed to create webhook. Please try again.');
    } finally {
      setIsCreatingDirect(false);
    }
  };

  const createRelayedWebhook = async () => {
    const relayUrl = localStorage.getItem('edge_relay_url');

    if (!relayUrl) {
      router.push('/setup');
      return;
    }

    setIsCreatingRelay(true);
    try {
      const userId = getUserId();

      const response = await fetch('/api/webhooks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          isRelayed: true,
          relayUrl
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create relayed webhook');
      }

      const { webhook } = await response.json();
      localStorage.setItem('currentWebhookId', webhook.id);
      router.push(`/webhook/${webhook.id}`);
    } catch (error) {
      console.error('Error creating relayed webhook:', error);
      alert('Failed to create relayed webhook. Please try again.');
    } finally {
      setIsCreatingRelay(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="h-full flex">
        {/* Left Sidebar - Actions & Branding */}
        <div className="w-80 border-r border-slate-200 bg-white/50 backdrop-blur-sm flex flex-col p-6">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#3ECF8E] shadow-lg shadow-emerald-500/20">
                <Webhook className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">Webhook Inspector</h1>
            </div>
            <p className="text-sm text-slate-600">Inspect and debug webhooks with ease</p>
          </div>

          {/* Quick Actions */}
          <div className="space-y-3 flex-1">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Quick Actions</p>
              <div className="space-y-2">
                <Button
                  onClick={createWebhook}
                  disabled={isCreatingDirect || isCreatingRelay}
                  className="w-full h-16 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white flex items-center justify-start gap-3 px-4 shadow-lg shadow-emerald-500/25"
                >
                  {isCreatingDirect ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                        <Zap className="h-4 w-4" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-semibold">Create New</p>
                        <p className="text-xs opacity-90">Direct webhook</p>
                      </div>
                    </>
                  )}
                </Button>
                <Button
                  onClick={createRelayedWebhook}
                  disabled={isCreatingDirect || isCreatingRelay}
                  variant="outline"
                  className="w-full h-16 border-slate-300 hover:bg-slate-100 flex items-center justify-start gap-3 px-4"
                >
                  {isCreatingRelay ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                        <Globe className="h-4 w-4 text-slate-700" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-semibold text-slate-700">Use Edge Function</p>
                        <p className="text-xs text-slate-600">Via Supabase Edge</p>
                      </div>
                    </>
                  )}
                </Button>

                {/* Info Card - When to use what */}
                <div className="mt-3 p-3 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-2 mb-2">
                    <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white text-xs">?</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-900 mb-1">Which should I choose?</p>
                      <div className="space-y-1.5 text-[10px] text-slate-700">
                        <div className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-bold">•</span>
                          <span><strong>Direct:</strong> Fastest setup, webhooks stored instantly in your database</span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <span className="text-blue-600 font-bold">•</span>
                          <span><strong>Edge Function:</strong> Global edge network, can forward to localhost for local dev</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full h-12 bg-white hover:bg-slate-50 border-slate-300 text-slate-900 text-sm"
                  onClick={() => router.push('/webhooks')}
                >
                  <List className="h-4 w-4 mr-2" />
                  View Existing Webhooks
                </Button>

                {/* Divider */}
                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-white px-2 text-xs text-slate-500">OR</span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full h-12 bg-gradient-to-r from-slate-900 to-slate-700 hover:bg-gradient-to-r hover:from-slate-800 hover:to-slate-600 border-slate-900 text-white hover:text-white text-sm transition-all"
                  onClick={() => window.open('https://vercel.com/new/clone?repository-url=https://github.com/anktsrkr/webhook-inspector', '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Deploy Your Own on Vercel
                </Button>
              </div>
            </div>
          </div>

          {/* Footer Link - Show if not in production OR if not configured */}
          {(process.env.NODE_ENV !== 'production' || !process.env.NEXT_PUBLIC_SUPABASE_URL) && (
            <div className="mt-auto pt-6 border-t border-slate-200">
              <Button
                variant="link"
                size="sm"
                className="w-full text-xs text-emerald-600 hover:text-emerald-700 justify-start px-0"
                onClick={() => router.push('/setup')}
              >
                <ArrowRight className="mr-2 h-3 w-3" />
                Configure Edge Function Relay
              </Button>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            {/* Features & How it Works Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Features */}
              <Card className="border-slate-200 shadow-xl">
                <CardHeader className="space-y-0.5 pb-4">
                  <CardTitle className="text-lg font-semibold">Features</CardTitle>
                  <CardDescription className="text-xs text-slate-600">
                    Everything you need for webhook debugging
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-start gap-2.5 p-2.5 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xs text-slate-900">Supabase Realtime</p>
                      <p className="text-[10px] text-slate-600">Live webhook updates via PostgreSQL triggers</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                      <Zap className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xs text-slate-900">Webhook Forwarding</p>
                      <p className="text-[10px] text-slate-600">Relay captured webhooks to any custom endpoint</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0">
                      <Database className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xs text-slate-900">Self-Hosted Data</p>
                      <p className="text-[10px] text-slate-600">Full control with your own Supabase instance</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0">
                      <Globe className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xs text-slate-900">Dual Deployment</p>
                      <p className="text-[10px] text-slate-600">Direct API or Edge Function modes</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                      <List className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xs text-slate-900">Complete Inspection</p>
                      <p className="text-[10px] text-slate-600">Headers, body, query params, and metadata</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center flex-shrink-0">
                      <Zap className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xs text-slate-900">No Signup Required</p>
                      <p className="text-[10px] text-slate-600">Start inspecting webhooks instantly, no account needed</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-gradient-to-br from-cyan-50 to-teal-50 border border-cyan-200 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-cyan-500 flex items-center justify-center flex-shrink-0">
                      <Database className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xs text-slate-900">Request History</p>
                      <p className="text-[10px] text-slate-600">All webhooks stored and searchable in your database</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* How it Works */}
              <Card className="border-slate-200 shadow-xl">
                <CardHeader className="space-y-0.5 pb-4">
                  <CardTitle className="text-lg font-semibold">How it Works</CardTitle>
                  <CardDescription className="text-xs text-slate-600">
                    Simple steps to start debugging webhooks
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">1</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-900 mb-0.5">Choose your mode</p>
                      <p className="text-[10px] text-slate-600 mb-1">Create a <strong>Direct</strong> webhook for instant setup, or <strong>Edge Function</strong> for global deployment</p>
                      <div className="text-[9px] text-slate-500 bg-white border border-slate-200 rounded px-1.5 py-0.5">
                        Both generate a unique URL instantly
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">2</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-900 mb-0.5">Configure forwarding (optional)</p>
                      <p className="text-[10px] text-slate-600 mb-1">Automatically forward captured webhooks to any endpoint you specify</p>
                      <div className="text-[9px] text-slate-500 bg-white border border-slate-200 rounded px-1.5 py-0.5">
                        Perfect for testing with real webhook data on localhost
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">3</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-900 mb-0.5">Send webhook requests</p>
                      <p className="text-[10px] text-slate-600">Configure your service to send webhooks to the generated URL</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">4</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-900 mb-0.5">Inspect in real-time</p>
                      <p className="text-[10px] text-slate-600 mb-1">View headers, body, query params, and all request details live</p>
                      <div className="text-[9px] text-slate-500 bg-white border border-slate-200 rounded px-1.5 py-0.5">
                        Powered by Supabase Realtime for instant updates
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">5</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-900 mb-0.5">Debug and manage</p>
                      <p className="text-[10px] text-slate-600 mb-1">Search through history, analyze patterns, and organize your webhooks</p>
                      <div className="text-[9px] text-slate-500 bg-white border border-slate-200 rounded px-1.5 py-0.5">
                        Full request history stored in your Supabase database
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
