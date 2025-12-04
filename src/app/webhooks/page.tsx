'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
    Loader2,
    Webhook,
    ArrowLeft,
    ExternalLink,
    Clock,
    Calendar,
    Activity,
    Database,
    Copy,
    Check,
    Trash2,
    Zap,
    Globe
} from 'lucide-react'
import { getUserId } from '@/lib/user-id'

interface WebhookData {
    id: string
    created_at: string
    last_request_at: string | null
    request_count: number
    is_relayed: boolean
    relay_url: string | null
    forward_url: string | null
}

export default function WebhooksPage() {
    const router = useRouter()
    const [webhooks, setWebhooks] = useState<WebhookData[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isCreatingDirect, setIsCreatingDirect] = useState(false)
    const [isCreatingRelay, setIsCreatingRelay] = useState(false)
    const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    useEffect(() => {
        fetchWebhooks()
    }, [])

    const fetchWebhooks = async () => {
        try {
            const userId = getUserId()
            const response = await fetch(`/api/webhooks/list?userId=${userId}`)

            if (!response.ok) {
                throw new Error('Failed to fetch webhooks')
            }

            const data = await response.json()
            setWebhooks(data.webhooks || [])
        } catch (error) {
            console.error('Error fetching webhooks:', error)
            setError('Failed to load webhooks. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    const copyToClipboard = async (text: string, id: string) => {
        try {
            await navigator.clipboard.writeText(text)
            setCopiedUrl(id)
            setTimeout(() => setCopiedUrl(null), 2000)
        } catch (error) {
            console.error('Failed to copy:', error)
        }
    }

    const deleteWebhook = async (id: string) => {
        if (!confirm('Are you sure you want to delete this webhook? This action cannot be undone.')) {
            return
        }

        setDeletingId(id)
        try {
            const response = await fetch(`/api/webhooks?id=${id}`, {
                method: 'DELETE',
            })

            if (!response.ok) {
                throw new Error('Failed to delete webhook')
            }

            // Remove from local state
            setWebhooks(webhooks.filter(w => w.id !== id))
        } catch (error) {
            console.error('Error deleting webhook:', error)
            alert('Failed to delete webhook. Please try again.')
        } finally {
            setDeletingId(null)
        }
    }

    const formatRelativeTime = (dateString: string | null) => {
        if (!dateString) return 'Never'

        const date = new Date(dateString)
        const now = new Date()
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

        if (diffInSeconds < 60) return 'Just now'
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
        return date.toLocaleDateString()
    }

    const createWebhook = async () => {
        setIsCreatingDirect(true)
        try {
            const userId = getUserId()

            const response = await fetch('/api/webhooks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userId }),
            })

            if (!response.ok) {
                throw new Error('Failed to create webhook')
            }

            const { webhook } = await response.json()
            // Navigate to webhook details immediately
            router.push(`/webhook/${webhook.id}`)
        } catch (error) {
            console.error('Error creating webhook:', error)
            alert('Failed to create webhook. Please try again.')
        } finally {
            setIsCreatingDirect(false)
        }
    }

    const createRelayedWebhook = async () => {
        // Check if relay is configured
        const relayUrl = localStorage.getItem('edge_relay_url')

        if (!relayUrl) {
            // If relay not configured, navigate to setup page
            router.push('/setup')
            return
        }

        setIsCreatingRelay(true)
        try {
            const userId = getUserId()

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
            })

            if (!response.ok) {
                throw new Error('Failed to create relayed webhook')
            }

            const { webhook } = await response.json()
            // Navigate to webhook details immediately
            router.push(`/webhook/${webhook.id}`)
        } catch (error) {
            console.error('Error creating relayed webhook:', error)
            alert('Failed to create relayed webhook. Please try again.')
        } finally {
            setIsCreatingRelay(false)
        }
    }

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    }

    const item = {
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0 }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            {/* Navigation */}
            <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-md">
                <div className="container mx-auto px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-lg">
                        <div className="p-1.5 bg-[#3ECF8E] rounded-lg">
                            <Webhook className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-slate-900">Webhook<span className="text-[#3ECF8E]">Inspector</span></span>
                    </div>
                </div>
            </nav>

            <main className="relative z-10 py-6 px-4">
                <div className="container mx-auto max-w-6xl">
                    {/* Header */}
                    <div className="mb-6">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push('/')}
                            className="mb-3 hover:bg-slate-200 text-slate-700 h-8"
                        >
                            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                            Back to Home
                        </Button>

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#3ECF8E] flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                    <Database className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-slate-900">My Webhooks</h1>
                                    <p className="text-xs text-slate-600">Webhooks created in this browser</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    onClick={createWebhook}
                                    disabled={isCreatingDirect || isCreatingRelay}
                                    className="h-8 gap-1.5 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white text-xs font-semibold shadow-lg shadow-emerald-500/25"
                                    size="sm"
                                >
                                    {isCreatingDirect ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                        <Zap className="w-3 h-3" />
                                    )}
                                    Create New
                                </Button>
                                <Button
                                    onClick={createRelayedWebhook}
                                    disabled={isCreatingDirect || isCreatingRelay}
                                    className="h-8 gap-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold shadow-lg shadow-blue-500/25"
                                    size="sm"
                                >
                                    {isCreatingRelay ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                        <Globe className="w-3 h-3" />
                                    )}
                                    Use Relay
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-16">
                            <div className="flex flex-col items-center gap-3">
                                <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
                                <p className="text-sm text-slate-600">Loading webhooks...</p>
                            </div>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <Card className="border-red-300 bg-gradient-to-br from-red-50 to-rose-50">
                            <CardContent className="p-4">
                                <p className="text-sm text-red-800">{error}</p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Empty State */}
                    {!isLoading && !error && webhooks.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center py-12"
                        >
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 mb-4">
                                <Webhook className="w-8 h-8 text-emerald-600" />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900 mb-1">No webhooks yet</h2>
                            <p className="text-sm text-slate-600 mb-4">
                                Create your first webhook to start capturing requests
                            </p>
                            <Button
                                onClick={() => router.push('/')}
                                size="sm"
                                className="bg-[#3ECF8E] hover:bg-[#2fb57a] text-white shadow-lg shadow-emerald-500/25"
                            >
                                <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                                Go to Home
                            </Button>
                        </motion.div>
                    )}

                    {/* Webhooks Grid */}
                    {!isLoading && !error && webhooks.length > 0 && (
                        <motion.div
                            variants={container}
                            initial="hidden"
                            animate="show"
                            className="grid md:grid-cols-2 lg:grid-cols-3 gap-3"
                        >
                            {webhooks.map((webhook) => {
                                const webhookUrl = webhook.is_relayed && webhook.relay_url
                                    ? webhook.relay_url
                                    : `${typeof window !== 'undefined' ? window.location.origin : ''}/api/webhook/${webhook.id}`;

                                return (
                                    <motion.div key={webhook.id} variants={item}>
                                        <div className="group relative h-full">
                                            <Card className="relative overflow-hidden border-slate-200 shadow-md hover:shadow-xl hover:border-emerald-200 transition-all duration-200 h-full bg-white">
                                                {/* Gradient accent bar */}
                                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-400 to-teal-500" />
                                                <CardContent className="p-4">
                                                    {/* Header */}
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center border border-emerald-200">
                                                                <Webhook className="w-4 h-4 text-emerald-600" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-sm font-semibold text-slate-900">Webhook</h3>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <div className="flex gap-1">
                                                                {webhook.is_relayed && (
                                                                    <span className="text-[10px] px-2 py-1 rounded-md bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 border border-blue-200 font-medium">
                                                                        Relayed
                                                                    </span>
                                                                )}
                                                                {webhook.forward_url && (
                                                                    <span className="text-[10px] px-2 py-1 rounded-md bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 border border-purple-200 font-medium">
                                                                        Forwarded
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <Button
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    deleteWebhook(webhook.id)
                                                                }}
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-6 px-2 gap-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                                                                disabled={deletingId === webhook.id}
                                                            >
                                                                {deletingId === webhook.id ? (
                                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                                ) : (
                                                                    <Trash2 className="w-3 h-3" />
                                                                )}
                                                                <span className="text-[10px] font-medium">Delete</span>
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    {/* Stats Grid */}
                                                    <div className="grid grid-cols-3 gap-2 mb-3">
                                                        <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                                                            <div className="flex items-center gap-1 mb-0.5">
                                                                <Activity className="w-3 h-3 text-emerald-600" />
                                                            </div>
                                                            <p className="text-lg font-bold text-slate-900">{webhook.request_count}</p>
                                                            <p className="text-[9px] text-slate-500 uppercase tracking-wide">Requests</p>
                                                        </div>
                                                        <div className="bg-slate-50 rounded-lg p-2 border border-slate-100 col-span-2">
                                                            <div className="flex items-center gap-1 mb-0.5">
                                                                <Clock className="w-3 h-3 text-slate-400" />
                                                            </div>
                                                            <p className="text-xs font-semibold text-slate-700">{formatRelativeTime(webhook.last_request_at)}</p>
                                                            <p className="text-[9px] text-slate-500 uppercase tracking-wide">Last Activity</p>
                                                        </div>
                                                    </div>

                                                    {/* Endpoint Cards */}
                                                    <div className="grid grid-cols-3 gap-2 mb-3">
                                                        {/* Direct URL Card - Always shown */}
                                                        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg p-2 border border-emerald-200">
                                                            <div className="flex items-center justify-between mb-0.5">
                                                                <div className="flex items-center gap-1">
                                                                    <ExternalLink className="w-3 h-3 text-emerald-600" />
                                                                </div>
                                                                <button
                                                                    onClick={() => copyToClipboard(`${typeof window !== 'undefined' ? window.location.origin : ''}/api/webhook/${webhook.id}`, `direct-${webhook.id}`)}
                                                                    className="p-0.5 hover:bg-emerald-100 rounded transition-colors"
                                                                    title="Copy Direct URL"
                                                                >
                                                                    {copiedUrl === `direct-${webhook.id}` ? (
                                                                        <Check className="w-3 h-3 text-emerald-600" />
                                                                    ) : (
                                                                        <Copy className="w-3 h-3 text-emerald-600" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                            <p className="text-xs font-semibold text-emerald-700">Direct</p>
                                                            <p className="text-[9px] text-emerald-600 uppercase tracking-wide">Endpoint</p>
                                                        </div>

                                                        {/* Relay URL Card */}
                                                        {webhook.is_relayed && webhook.relay_url ? (
                                                            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-2 border border-blue-200">
                                                                <div className="flex items-center justify-between mb-0.5">
                                                                    <div className="flex items-center gap-1">
                                                                        <ExternalLink className="w-3 h-3 text-blue-600" />
                                                                    </div>
                                                                    <button
                                                                        onClick={() => copyToClipboard(`${webhook.relay_url}/${webhook.id}`, `relay-${webhook.id}`)}
                                                                        className="p-0.5 hover:bg-blue-100 rounded transition-colors"
                                                                        title="Copy Relay URL"
                                                                    >
                                                                        {copiedUrl === `relay-${webhook.id}` ? (
                                                                            <Check className="w-3 h-3 text-blue-600" />
                                                                        ) : (
                                                                            <Copy className="w-3 h-3 text-blue-600" />
                                                                        )}
                                                                    </button>
                                                                </div>
                                                                <p className="text-xs font-semibold text-blue-700">Relay</p>
                                                                <p className="text-[9px] text-blue-600 uppercase tracking-wide">Endpoint</p>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-slate-50 rounded-lg p-2 border border-slate-200 opacity-60">
                                                                <div className="flex items-center justify-between mb-0.5">
                                                                    <div className="flex items-center gap-1">
                                                                        <ExternalLink className="w-3 h-3 text-slate-400" />
                                                                    </div>
                                                                </div>
                                                                <p className="text-xs font-semibold text-slate-500">Relay</p>
                                                                <p className="text-[9px] text-slate-400 uppercase tracking-wide">Not Configured</p>
                                                            </div>
                                                        )}

                                                        {/* Forward URL Card */}
                                                        {webhook.forward_url ? (
                                                            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-2 border border-purple-200">
                                                                <div className="flex items-center justify-between mb-0.5">
                                                                    <div className="flex items-center gap-1">
                                                                        <ExternalLink className="w-3 h-3 text-purple-600" />
                                                                    </div>
                                                                    <button
                                                                        onClick={() => copyToClipboard(webhook.forward_url!, `forward-${webhook.id}`)}
                                                                        className="p-0.5 hover:bg-purple-100 rounded transition-colors"
                                                                        title="Copy Forward URL"
                                                                    >
                                                                        {copiedUrl === `forward-${webhook.id}` ? (
                                                                            <Check className="w-3 h-3 text-purple-600" />
                                                                        ) : (
                                                                            <Copy className="w-3 h-3 text-purple-600" />
                                                                        )}
                                                                    </button>
                                                                </div>
                                                                <p className="text-xs font-semibold text-purple-700">Forward</p>
                                                                <p className="text-[9px] text-purple-600 uppercase tracking-wide">Target</p>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-slate-50 rounded-lg p-2 border border-slate-200 opacity-60">
                                                                <div className="flex items-center justify-between mb-0.5">
                                                                    <div className="flex items-center gap-1">
                                                                        <ExternalLink className="w-3 h-3 text-slate-400" />
                                                                    </div>
                                                                </div>
                                                                <p className="text-xs font-semibold text-slate-500">Forward</p>
                                                                <p className="text-[9px] text-slate-400 uppercase tracking-wide">Not Configured</p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Metadata */}
                                                    <div className="mb-3">
                                                        <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                                                            <Calendar className="w-3 h-3 text-slate-400" />
                                                            <span>Created {formatRelativeTime(webhook.created_at)}</span>
                                                        </div>
                                                    </div>

                                                    {/* Action Button */}
                                                    <Button
                                                        onClick={() => router.push(`/webhook/${webhook.id}`)}
                                                        className="w-full h-8 gap-1.5 bg-[#3ECF8E] hover:bg-[#2fb57a] text-white text-xs font-semibold shadow-lg shadow-emerald-500/25"
                                                        size="sm"
                                                    >
                                                        View Details
                                                        <ArrowLeft className="w-3 h-3 rotate-180" />
                                                    </Button>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}
                </div>
            </main>
        </div>
    )
}
