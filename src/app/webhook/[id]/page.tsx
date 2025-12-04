'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useWebhookStore } from '@/store/webhook-store'
import { WebhookRequest } from '@/types/webhook'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import RequestList from '@/components/request-list'
import RequestDetails from '@/components/request-details'
import WebhookHeader from '@/components/webhook-header'
import StatusBar from '@/components/status-bar'
import RelayConfigDialog, { ForwardConfig } from '@/components/relay-config-dialog'

interface WebhookData {
    id: string
    forward_url: string | null
    forward_config: ForwardConfig
    relay_url: string | null
}

export default function WebhookPage() {
    const params = useParams()
    const webhookId = params.id as string
    const [isLoading, setIsLoading] = useState(true)
    const [webhookData, setWebhookData] = useState<WebhookData | null>(null)
    const [configDialogOpen, setConfigDialogOpen] = useState(false)

    // Use a ref for webhookData to access it in the subscription callback
    // without triggering a re-subscription when the data changes
    const webhookDataRef = useRef(webhookData)

    useEffect(() => {
        webhookDataRef.current = webhookData
    }, [webhookData])

    const { setWebhookId, requests, setRequests, addRequest, clearRequests } = useWebhookStore()

    // Calculate stats
    const stats = useMemo(() => {
        const now = new Date()
        const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)

        const recentRequests = requests.filter(r => new Date(r.created_at) > last24h)

        return {
            total: requests.length,
            recent24h: recentRequests.length,
            lastRequest: requests[0]?.created_at || null,
        }
    }, [requests])

    useEffect(() => {
        if (!webhookId) return

        setWebhookId(webhookId)
        localStorage.setItem('currentWebhookId', webhookId)

        const supabase = createClient()

        // Fetch webhook data
        const fetchWebhookData = async () => {
            const { data, error } = await supabase
                .from('webhooks')
                .select('id, forward_url, forward_config, relay_url')
                .eq('id', webhookId)
                .single()

            if (!error && data) {
                setWebhookData(data as WebhookData)
            }
        }

        // Fetch existing requests
        const fetchRequests = async () => {
            const { data, error } = await supabase
                .from('requests')
                .select('*')
                .eq('webhook_id', webhookId)
                .order('created_at', { ascending: false })
                .limit(100)

            if (!error && data) {
                setRequests(data as WebhookRequest[])
            }
            setIsLoading(false)
        }

        fetchWebhookData()
        fetchRequests()

        // Subscribe to real-time updates
        const channel = supabase
            .channel('requests-channel')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'requests',
                    filter: `webhook_id=eq.${webhookId}`,
                },
                async (payload) => {
                    const newRequest = payload.new as WebhookRequest
                    addRequest(newRequest)

                    // Note: Forwarding happens server-side for Direct Mode (forwarded=true)
                    // For Relay Mode (forwarded=false), we need to forward client-side

                    console.log('⚡ [CLIENT] Real-time update received:', {
                        id: newRequest.id,
                        method: newRequest.method,
                        forwarded: newRequest.forwarded,
                        hasForwardUrl: !!webhookDataRef.current?.forward_url
                    })

                    if (webhookDataRef.current?.forward_url && !newRequest.forwarded) {
                        console.log('🚀 [CLIENT] Initiating client-side forward (Relay Mode)')
                        try {
                            const response = await fetch('/api/forward-webhook', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    targetUrl: webhookDataRef.current.forward_url,
                                    requestData: {
                                        method: newRequest.method,
                                        headers: newRequest.headers,
                                        body: newRequest.body,
                                        query_params: newRequest.query_params,
                                        path: newRequest.path,
                                    },
                                    config: webhookDataRef.current.forward_config,
                                }),
                            })

                            const result = await response.json()
                            console.log('✅ [CLIENT] Forward result:', result)

                            if (result.success) {
                                toast.success('Relay Forwarded', {
                                    description: `Forwarded to ${webhookDataRef.current.forward_url}`,
                                })
                            } else {
                                console.error('❌ [CLIENT] Forward failed:', result.error)
                                toast.error('Relay Forward Failed', {
                                    description: result.error || 'Failed to forward request',
                                })
                            }
                        } catch (error) {
                            console.error('❌ [CLIENT] Forward error:', error)
                            toast.error('Forward Error', {
                                description: 'An error occurred while forwarding',
                            })
                        }
                    } else if (webhookDataRef.current?.forward_url && newRequest.forwarded) {
                        console.log('⏭️ [CLIENT] Skipping forward (already forwarded by server)')
                        // Just show a toast for server-side forwarded requests
                        toast.success('Request Received & Forwarded', {
                            description: `Forwarded to ${webhookDataRef.current.forward_url}`,
                        })
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [webhookId, setWebhookId, setRequests, addRequest])

    const handleClearAll = async () => {
        if (!confirm('Are you sure you want to clear all requests?')) return

        const supabase = createClient()
        await supabase.from('requests').delete().eq('webhook_id', webhookId)
        clearRequests()
        toast.success('Cleared', { description: 'All requests have been deleted' })
    }

    return (
        <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
            <WebhookHeader
                webhookId={webhookId}
                forwardUrl={webhookData?.forward_url || null}
                relayUrl={webhookData?.relay_url || null}
                onConfigure={() => setConfigDialogOpen(true)}
            />

            <div className="flex-1 flex overflow-hidden">
                {/* Sidebar: Request List */}
                <div className="w-[350px] flex-shrink-0 flex flex-col border-r border-slate-200 bg-white shadow-sm">
                    <RequestList onClear={handleClearAll} hasRequests={requests.length > 0} />
                </div>

                {/* Main: Request Details */}
                <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
                    {isLoading ? (
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-emerald-600 mb-4" />
                            <p className="text-slate-600 font-medium">Loading requests...</p>
                        </div>
                    ) : (
                        <RequestDetails />
                    )}
                </div>
            </div>

            <StatusBar
                stats={stats}
                isRelayActive={!!webhookData?.forward_url}
                forwardUrl={webhookData?.forward_url || null}
            />

            <RelayConfigDialog
                open={configDialogOpen}
                onOpenChange={setConfigDialogOpen}
                webhookId={webhookId}
                initialUrl={webhookData?.forward_url || null}
                initialConfig={webhookData?.forward_config || null}
                onSaveSuccess={(data) => setWebhookData(data)}
            />
        </div>
    )
}
