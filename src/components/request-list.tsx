'use client'

import { useWebhookStore } from '@/store/webhook-store'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { getMethodColor, formatRelativeTime, formatBytes } from '@/lib/utils/format'
import { Search, Trash2, Inbox, Filter } from 'lucide-react'
import { useMemo } from 'react'

interface RequestListProps {
    onClear: () => void
    hasRequests: boolean
}

export default function RequestList({ onClear, hasRequests }: RequestListProps) {
    const { requests, selectedRequest, setSelectedRequest, searchQuery, setSearchQuery } = useWebhookStore()

    const filteredRequests = useMemo(() => {
        if (!searchQuery) return requests

        const query = searchQuery.toLowerCase()
        return requests.filter((req) => {
            return (
                req.method.toLowerCase().includes(query) ||
                req.ip_address.toLowerCase().includes(query) ||
                JSON.stringify(req.headers).toLowerCase().includes(query) ||
                (req.body && req.body.toLowerCase().includes(query))
            )
        })
    }, [requests, searchQuery])

    return (
        <div className="flex flex-col h-full bg-slate-50/50">
            {/* Sidebar Header */}
            <div className="p-4 space-y-3 bg-white border-b border-slate-200">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900">
                        Requests <span className="text-slate-500 ml-1 font-normal">({filteredRequests.length})</span>
                    </h2>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                        onClick={onClear}
                        disabled={!hasRequests}
                        title="Clear all requests"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Filter requests..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-9 pl-9 text-sm bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-200 transition-all shadow-sm border-slate-200"
                    />
                </div>
            </div>

            {/* List Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
                {filteredRequests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center opacity-60">
                        <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center mb-3 border border-slate-200">
                            {searchQuery ? <Filter className="h-5 w-5 text-slate-400" /> : <Inbox className="h-5 w-5 text-slate-400" />}
                        </div>
                        <p className="text-sm font-medium text-slate-600">
                            {searchQuery ? 'No matches' : 'No requests'}
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {filteredRequests.map((request) => {
                            const isSelected = selectedRequest?.id === request.id
                            const contentType = request.headers['content-type'] || request.headers['Content-Type'] || '-'
                            const shortContentType = contentType.split(';')[0]

                            return (
                                <button
                                    key={request.id}
                                    onClick={() => setSelectedRequest(request)}
                                    className={`
                                        w-full text-left p-3 rounded-xl border transition-all duration-200 group relative overflow-hidden
                                        ${isSelected
                                            ? 'bg-white border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20 z-10'
                                            : 'bg-white border-slate-200 hover:border-emerald-200 hover:shadow-md hover:-translate-y-0.5'
                                        }
                                    `}
                                >
                                    {isSelected && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />
                                    )}

                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <Badge variant="secondary" className={`
                                                h-5 px-1.5 text-[10px] font-bold font-mono rounded-md shrink-0
                                                ${request.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                                                    request.method === 'POST' ? 'bg-emerald-100 text-emerald-700' :
                                                        request.method === 'PUT' ? 'bg-orange-100 text-orange-700' :
                                                            request.method === 'DELETE' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}
                                            `}>
                                                {request.method}
                                            </Badge>
                                            <span className={`text-xs font-medium truncate ${isSelected ? 'text-slate-900' : 'text-slate-700'}`} title={request.path || ''}>
                                                {request.path}
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                            {formatRelativeTime(request.created_at)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pl-1">
                                        <div className="flex items-center gap-3 text-[10px] text-slate-500 font-medium">
                                            <span className="flex items-center gap-1">
                                                {formatBytes(request.size)}
                                            </span>
                                            {shortContentType !== '-' && (
                                                <span className="flex items-center gap-1 max-w-[120px] truncate" title={contentType}>
                                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                    {shortContentType}
                                                </span>
                                            )}
                                        </div>
                                        {request.forwarded && (
                                            <Badge variant="outline" className="h-4 px-1 text-[9px] border-blue-200 text-blue-600 bg-blue-50">
                                                Forwarded
                                            </Badge>
                                        )}
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
