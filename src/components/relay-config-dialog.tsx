'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Loader2, CheckCircle2, ArrowRightLeft, Globe, Shield, Zap, AlertCircle, Info, X } from 'lucide-react'
import { toast } from 'sonner'

export interface ForwardConfig {
    method?: boolean
    headers?: boolean
    body?: boolean
    query_params?: boolean
    append_path?: boolean
}

interface RelayConfigDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    webhookId: string
    initialUrl: string | null
    initialConfig: ForwardConfig | null
    onSaveSuccess: (data: any) => void
}

export default function RelayConfigDialog({
    open,
    onOpenChange,
    webhookId,
    initialUrl,
    initialConfig,
    onSaveSuccess
}: RelayConfigDialogProps) {
    const [forwardUrl, setForwardUrl] = useState('')
    const [forwardConfig, setForwardConfig] = useState<ForwardConfig>({
        method: true,
        headers: true,
        body: true,
        query_params: true,
        append_path: false,
    })
    const [isSaving, setIsSaving] = useState(false)

    // Reset state when dialog opens or initial data changes
    useEffect(() => {
        if (open) {
            setForwardUrl(initialUrl || '')
            if (initialConfig && Object.keys(initialConfig).length > 0) {
                setForwardConfig(initialConfig)
            } else {
                setForwardConfig({
                    method: true,
                    headers: true,
                    body: true,
                    query_params: true,
                    append_path: false,
                })
            }
        }
    }, [open, initialUrl, initialConfig])

    const handleSaveConfig = async () => {
        setIsSaving(true)
        try {
            const response = await fetch('/api/webhooks', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    webhookId,
                    forwardUrl: forwardUrl || null,
                    forwardConfig,
                }),
            })

            if (!response.ok) {
                throw new Error('Failed to save configuration')
            }

            const { webhook } = await response.json()
            onSaveSuccess(webhook)
            onOpenChange(false)
            toast.success('Configuration Saved', {
                description: 'Relay configuration has been updated successfully.',
            })
        } catch (error) {
            console.error('Save config error:', error)
            toast.error('Save Failed', {
                description: 'Failed to save configuration. Please try again.',
            })
        } finally {
            setIsSaving(false)
        }
    }

    const isConfigured = !!initialUrl
    const hasChanges = forwardUrl !== (initialUrl || '')

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[550px] gap-0 p-0 overflow-hidden border border-slate-200 bg-white shadow-xl">
                {/* Header */}
                <div className="relative px-5 pt-4 pb-3 border-b border-slate-200 bg-white">
                    <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center border border-emerald-200">
                            <ArrowRightLeft className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="flex-1">
                            <DialogTitle className="text-lg font-bold mb-0.5 text-slate-900">Webhook Relay</DialogTitle>
                            <DialogDescription className="text-xs text-slate-600">
                                Forward webhooks to your local development environment
                            </DialogDescription>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="px-5 py-4 space-y-4 bg-slate-50">
                    {/* Status Banner */}
                    {isConfigured && (
                        <div className="flex items-start gap-2.5 p-3 bg-white border border-emerald-200 rounded-lg">
                            <div className="mt-0.5">
                                <Zap className="h-4 w-4 text-emerald-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-xs font-semibold text-emerald-700">Relay Active</span>
                                    <div className="flex h-1.5 w-1.5">
                                        <span className="animate-ping absolute inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                                    </div>
                                </div>
                                <p className="text-[10px] text-emerald-600 font-mono break-all">
                                    {initialUrl}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Target URL Section */}
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                            <Globe className="h-3.5 w-3.5 text-slate-500" />
                            <Label htmlFor="forward-url" className="text-xs font-semibold text-slate-900">
                                Target URL
                            </Label>
                        </div>

                        <div className="space-y-1.5">
                            <Input
                                id="forward-url"
                                placeholder="http://localhost:3000/api/webhooks"
                                value={forwardUrl}
                                onChange={(e) => setForwardUrl(e.target.value)}
                                className="font-mono text-xs h-9 bg-white border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 placeholder:text-slate-400"
                            />
                            <div className="flex items-start gap-1.5 text-[10px] text-slate-600">
                                <Info className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                <p>Enter the destination URL (e.g., localhost or public endpoint). Leave empty to disable relay.</p>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-slate-200" />
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase">
                            <span className="bg-slate-50 px-2 text-slate-500 font-medium">Options</span>
                        </div>
                    </div>

                    {/* Forwarding Options Section */}
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                            <Shield className="h-3.5 w-3.5 text-slate-500" />
                            <Label className="text-xs font-semibold text-slate-900">
                                Request Forwarding
                            </Label>
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                            {[
                                {
                                    id: 'method',
                                    label: 'HTTP Method',
                                    description: 'Forward the original HTTP method (GET, POST, etc.)',
                                    checked: forwardConfig.method
                                },
                                {
                                    id: 'headers',
                                    label: 'Headers',
                                    description: 'Include all request headers',
                                    checked: forwardConfig.headers
                                },
                                {
                                    id: 'body',
                                    label: 'Request Body',
                                    description: 'Forward the complete request payload',
                                    checked: forwardConfig.body
                                },
                                {
                                    id: 'query_params',
                                    label: 'Query Parameters',
                                    description: 'Append URL query parameters',
                                    checked: forwardConfig.query_params
                                },
                                {
                                    id: 'append_path',
                                    label: 'Request Path',
                                    description: 'Append the original request path to target URL',
                                    checked: forwardConfig.append_path
                                },
                            ].map((option) => (
                                <div
                                    key={option.id}
                                    className="group relative flex items-start gap-2.5 p-2.5 border border-slate-200 rounded-lg hover:border-emerald-300 hover:bg-white transition-all cursor-pointer bg-white"
                                    onClick={() => setForwardConfig({ ...forwardConfig, [option.id]: !option.checked })}
                                >
                                    <Checkbox
                                        id={`forward-${option.id}`}
                                        checked={option.checked}
                                        onCheckedChange={(checked) =>
                                            setForwardConfig({ ...forwardConfig, [option.id]: checked as boolean })
                                        }
                                        className="mt-0.5"
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <label
                                            htmlFor={`forward-${option.id}`}
                                            className="text-xs font-medium leading-none cursor-pointer block mb-0.5 text-slate-900"
                                        >
                                            {option.label}
                                        </label>
                                        <p className="text-[10px] text-slate-600 leading-relaxed">
                                            {option.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Warning for no URL */}
                    {!forwardUrl && (
                        <div className="flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
                            <AlertCircle className="h-3.5 w-3.5 text-amber-600 mt-0.5" />
                            <p className="text-[10px] text-amber-700">
                                No target URL configured. Webhooks will not be forwarded.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-5 py-3 border-t border-slate-200 bg-white flex items-center justify-between gap-3">
                    <div className="flex-1">
                        {hasChanges && (
                            <div className="text-[10px] text-slate-600 flex items-center gap-1.5">
                                <div className="h-1.5 w-1.5 rounded-full bg-amber-500"></div>
                                Unsaved changes
                            </div>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            className="h-8 text-xs text-slate-700 hover:bg-slate-100"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveConfig}
                            disabled={isSaving}
                            className="h-8 min-w-[100px] text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                                    Save Changes
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
