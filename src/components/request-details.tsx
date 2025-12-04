'use client'

import { useState } from 'react'
import { useWebhookStore } from '@/store/webhook-store'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Copy, FileJson, Code, List, Database, Check, Terminal, Share2 } from 'lucide-react'
import { formatJson, copyToClipboard } from '@/lib/utils/format'
import { Badge } from '@/components/ui/badge'

export default function RequestDetails() {
    const { selectedRequest } = useWebhookStore()
    const [copySuccess, setCopySuccess] = useState<string | null>(null)

    const handleCopy = async (text: string, key: string) => {
        try {
            await copyToClipboard(text)
            setCopySuccess(key)
            setTimeout(() => setCopySuccess(null), 2000)
        } catch (error) {
            console.error('Failed to copy:', error)
        }
    }

    const generateCurlCommand = (req: typeof selectedRequest) => {
        if (!req) return ''
        let command = `curl -X ${req.method} "${process.env.NEXT_PUBLIC_APP_URL || ''}${req.path}"`

        Object.entries(req.headers).forEach(([key, value]) => {
            command += ` \\\n  -H "${key}: ${value}"`
        })

        if (req.body) {
            command += ` \\\n  -d '${req.body}'`
        }

        return command
    }

    if (!selectedRequest) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center bg-slate-50">
                <div className="w-16 h-16 rounded-full bg-white shadow-md flex items-center justify-center mb-4 border border-slate-200">
                    <Share2 className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-1">Select a Request</h3>
                <p className="text-sm text-slate-600">
                    Choose a request from the sidebar to view details
                </p>
            </div>
        )
    }

    const formattedBody = selectedRequest.body ? formatJson(selectedRequest.body) : ''
    const isJsonBody = selectedRequest.body && (() => {
        try {
            JSON.parse(selectedRequest.body)
            return true
        } catch {
            return false
        }
    })()

    const headerCount = Object.keys(selectedRequest.headers).length
    const queryCount = Object.keys(selectedRequest.query_params).length

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Request Header */}
            <div className="px-6 py-6 bg-white shadow-sm border-b border-slate-200">
                <div className="flex items-start justify-between mb-6">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                            <span className={`
                                text-lg font-bold font-mono
                                ${selectedRequest.method === 'GET' ? 'text-blue-600' :
                                    selectedRequest.method === 'POST' ? 'text-emerald-600' :
                                        selectedRequest.method === 'PUT' ? 'text-orange-600' :
                                            selectedRequest.method === 'DELETE' ? 'text-red-600' : 'text-gray-600'}
                            `}>
                                {selectedRequest.method}
                            </span>
                            <h2 className="text-lg font-medium text-slate-900 font-mono break-all">
                                {selectedRequest.path}
                            </h2>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-600 font-mono">
                            <span className="bg-slate-100 px-1.5 py-0.5 rounded-md text-slate-700">ID: {selectedRequest.id}</span>
                            <span>•</span>
                            <span>{new Date(selectedRequest.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(generateCurlCommand(selectedRequest), 'curl')}
                        className="h-8 gap-2 text-xs font-mono shadow-sm bg-white hover:bg-slate-50 border-slate-200"
                    >
                        {copySuccess === 'curl' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Terminal className="h-3.5 w-3.5" />}
                        {copySuccess === 'curl' ? 'Copied' : 'cURL'}
                    </Button>
                </div>

                <Tabs defaultValue="body" className="w-full">
                    <TabsList className="h-auto w-full justify-start bg-transparent p-0 gap-6 rounded-none border-b border-slate-200">
                        <TabsTrigger
                            value="body"
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent px-0 pb-3 text-sm font-medium text-slate-600 data-[state=active]:text-slate-900 data-[state=active]:font-semibold transition-all"
                        >
                            Body
                        </TabsTrigger>
                        <TabsTrigger
                            value="headers"
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent px-0 pb-3 text-sm font-medium text-slate-600 data-[state=active]:text-slate-900 data-[state=active]:font-semibold transition-all"
                        >
                            Headers <span className="ml-2 text-[10px] bg-slate-100 px-1.5 py-0.5 rounded-full text-slate-700">{headerCount}</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="query"
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-emerald-500 data-[state=active]:bg-transparent px-0 pb-3 text-sm font-medium text-slate-600 data-[state=active]:text-slate-900 data-[state=active]:font-semibold transition-all"
                        >
                            Query Params <span className="ml-2 text-[10px] bg-slate-100 px-1.5 py-0.5 rounded-full text-slate-700">{queryCount}</span>
                        </TabsTrigger>
                    </TabsList>

                    <div className="pt-6 h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
                        <TabsContent value="body" className="mt-0 h-full">
                            <div className="relative h-full">
                                <div className="absolute top-3 right-4 z-10">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleCopy(selectedRequest.body || '', 'body')}
                                        className="h-7 text-xs gap-1.5 hover:bg-slate-100 bg-white shadow-sm border border-slate-200"
                                        disabled={!selectedRequest.body}
                                    >
                                        {copySuccess === 'body' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                                        Copy
                                    </Button>
                                </div>
                                {selectedRequest.body ? (
                                    <div className="h-full bg-slate-50 rounded-xl p-5 font-mono text-sm overflow-auto shadow-sm border border-slate-200">
                                        <pre className="text-slate-800 leading-relaxed">
                                            {isJsonBody ? formattedBody : selectedRequest.body}
                                        </pre>
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-slate-500">
                                        <FileJson className="h-10 w-10 mb-3 opacity-20" />
                                        <span className="text-sm font-medium opacity-60">No body content</span>
                                    </div>
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="headers" className="mt-0">
                            <div className="rounded-xl overflow-hidden bg-white shadow-sm border border-slate-200">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-600 font-semibold tracking-wider border-b border-slate-200">
                                        <tr>
                                            <th className="px-5 py-3 w-1/3">Key</th>
                                            <th className="px-5 py-3">Value</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 bg-white">
                                        {Object.entries(selectedRequest.headers).map(([key, value]) => (
                                            <tr key={key} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-5 py-3 font-mono text-slate-600 font-medium">{key}</td>
                                                <td className="px-5 py-3 font-mono break-all text-slate-800">{value}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </TabsContent>

                        <TabsContent value="query" className="mt-0">
                            {queryCount > 0 ? (
                                <div className="rounded-xl overflow-hidden bg-white shadow-sm border border-slate-200">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-slate-50 text-xs uppercase text-slate-600 font-semibold tracking-wider border-b border-slate-200">
                                            <tr>
                                                <th className="px-5 py-3 w-1/3">Key</th>
                                                <th className="px-5 py-3">Value</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 bg-white">
                                            {Object.entries(selectedRequest.query_params).map(([key, value]) => (
                                                <tr key={key} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-5 py-3 font-mono text-slate-600 font-medium">{key}</td>
                                                    <td className="px-5 py-3 font-mono break-all text-slate-800">{value}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="h-40 flex flex-col items-center justify-center text-slate-500 rounded-xl bg-slate-50 shadow-sm border border-slate-200">
                                    <Database className="h-8 w-8 mb-3 opacity-20" />
                                    <span className="text-sm font-medium opacity-60">No query parameters</span>
                                </div>
                            )}
                        </TabsContent>
                    </div>
                </Tabs>
            </div>
        </div>
    )
}
