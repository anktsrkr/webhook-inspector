'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Copy, CheckCircle2, Settings, Zap, Slash, ArrowRightLeft, Globe, Radio, ArrowRight, ArrowUpRight } from 'lucide-react'

import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { copyToClipboard, getWebhookRelayUrl, getWebhookUrl } from '@/lib/utils/format'


interface WebhookHeaderProps {
    webhookId: string
    forwardUrl: string | null
    relayUrl: string | null
    onConfigure: () => void
}

export default function WebhookHeader({ webhookId, forwardUrl, relayUrl, onConfigure }: WebhookHeaderProps) {
    const [incomingCopySuccess, setIncomingCopySuccess] = useState(false)
    const [outgoingCopySuccess, setOutgoingCopySuccess] = useState(false)
    const [useEdgeFunction, setUseEdgeFunction] = useState(!!relayUrl)

    useEffect(() => {
        if (relayUrl) {
            setUseEdgeFunction(true)
        }
    }, [relayUrl])

    const incomingUrl = useEdgeFunction && relayUrl ? getWebhookRelayUrl(relayUrl, webhookId) : getWebhookUrl(webhookId)
    const hasRelay = !!relayUrl

    const handleIncomingCopy = async () => {
        try {
            await copyToClipboard(incomingUrl)
            setIncomingCopySuccess(true)
            toast.success('Copied!', { description: 'Incoming URL copied to clipboard' })
            setTimeout(() => setIncomingCopySuccess(false), 2000)
        } catch (error) {
            console.error('Failed to copy:', error)
            toast.error('Failed to copy URL')
        }
    }

    const handleOutgoingCopy = async () => {
        try {
            await copyToClipboard(forwardUrl!)
            setOutgoingCopySuccess(true)
            toast.success('Copied!', { description: 'Outgoing URL copied to clipboard' })
            setTimeout(() => setOutgoingCopySuccess(false), 2000)
        } catch (error) {
            console.error('Failed to copy:', error)
            toast.error('Failed to copy URL')
        }
    }



    return (
        <div className="h-14 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm flex items-center px-4 justify-between gap-4 z-50">
            <div className="flex items-center gap-2 min-w-0">
                <Link href="/webhooks">
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-slate-700 hover:bg-slate-200">
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Back</span>
                    </Button>
                </Link>

                <div className="flex items-center gap-2 font-bold text-lg">
                    <div className="p-1.5 bg-[#3ECF8E] rounded-lg">
                        <Zap className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-slate-900">Webhook<span className="text-[#3ECF8E]">Inspector</span></span>
                </div>

                {/* Incoming URL Section - Always visible */}
                <div className="flex items-center gap-1 min-w-0 pl-1 pr-1 py-0.5 rounded-lg bg-white border border-slate-200 shadow-sm transition-all ml-2">
                    {hasRelay && (
                        <div className="flex items-center gap-0.5 bg-slate-50 rounded-md p-0.5 mr-1.5 shadow-sm">
                            <button
                                onClick={() => setUseEdgeFunction(false)}
                                className={`flex items-center gap-1 px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all ${!useEdgeFunction
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                            >
                                <Globe className="h-3 w-3" />
                                <span>Direct</span>
                            </button>
                            <button
                                onClick={() => setUseEdgeFunction(true)}
                                className={`flex items-center gap-1 px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all ${useEdgeFunction
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                    }`}
                            >
                                <Radio className="h-3 w-3" />
                                <span>Edge</span>
                            </button>
                        </div>
                    )}

                    {!hasRelay && (
                        <div className="flex items-center gap-0.5 bg-slate-50 rounded-md p-0.5 mr-1.5 shadow-sm">
                            <div className="flex items-center gap-1 px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider transition-all bg-emerald-100 text-emerald-700">
                                <Globe className="h-3 w-3" />
                                <span>Direct</span>
                            </div>
                        </div>
                    )}

                    <span className={`text-xs font-mono truncate max-w-[200px] sm:max-w-md px-2 ${useEdgeFunction ? 'text-blue-700' : 'text-emerald-700'}`}>
                        {incomingUrl}
                    </span>

                    <Button
                        variant="ghost"
                        size="icon"
                        className={`h-7 w-7 rounded-md ml-1 ${useEdgeFunction ? 'hover:bg-blue-50 text-blue-600 hover:text-blue-600' : 'hover:bg-emerald-50 text-emerald-600 hover:text-emerald-600'}`}
                        onClick={handleIncomingCopy}
                    >
                        {incomingCopySuccess ? (
                            <CheckCircle2 className={`h-3.5 w-3.5 ${useEdgeFunction ? 'text-blue-600' : 'text-emerald-600'}`} />
                        ) : (
                            <Copy className="h-3.5 w-3.5" />
                        )}
                    </Button>
                </div>

                {/* Arrow indicator between Incoming and Outgoing - Only when relay is active */}
                {forwardUrl && (
                    <div className="flex items-center px-1 text-muted-foreground/40">
                        <ArrowRight className="h-4 w-4" />
                    </div>
                )}

                {/* Outgoing URL Section - Conditional */}
                {forwardUrl && (
                    <div className="flex items-center gap-1 min-w-0 pl-1 pr-1 py-0.5 rounded-lg bg-white border border-purple-200 shadow-sm transition-all">
                        <div className="h-7 w-7 flex items-center justify-center mr-1 bg-purple-50 rounded-md shadow-sm">
                            <ArrowUpRight className="h-3.5 w-3.5 text-purple-600" />
                        </div>

                        <span className="text-xs font-mono truncate max-w-[200px] sm:max-w-md text-purple-700 font-semibold px-2">
                            {forwardUrl}
                        </span>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-md ml-1 hover:bg-purple-50 text-purple-600/70 hover:text-purple-600"
                            onClick={handleOutgoingCopy}
                        >
                            {outgoingCopySuccess ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-purple-600" />
                            ) : (
                                <Copy className="h-3.5 w-3.5" />
                            )}
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    onClick={onConfigure}
                    className="h-8 gap-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/25"
                >
                    <Settings className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Configure Forwarding</span>
                </Button>
            </div>
        </div>
    )
}
