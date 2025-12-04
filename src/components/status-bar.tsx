'use client'

import { Activity, Wifi, Clock, ArrowRightLeft } from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils/format'

interface StatusBarProps {
    stats: {
        total: number
        recent24h: number
        lastRequest: string | null
    }
    isRelayActive: boolean
    forwardUrl: string | null
}

export default function StatusBar({ stats, isRelayActive, forwardUrl }: StatusBarProps) {
    return (
        <div className="h-8 bg-white border-t border-slate-200 flex items-center px-4 text-[11px] font-mono text-slate-600 select-none justify-between shadow-sm">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                    <Wifi className="h-3 w-3 text-emerald-500" />
                    <span>Connected</span>
                </div>
                <div className="w-px h-3 bg-border/50" />
                <div className="flex items-center gap-1.5 hover:text-foreground transition-colors">
                    <Activity className="h-3 w-3" />
                    <span>{stats.total} Requests</span>
                </div>
                <div className="hidden sm:flex items-center gap-4">
                    <div className="w-px h-3 bg-border/50" />
                    <span>{stats.recent24h} in last 24h</span>
                    {stats.lastRequest && (
                        <>
                            <div className="w-px h-3 bg-border/50" />
                            <div className="flex items-center gap-1.5">
                                <Clock className="h-3 w-3" />
                                <span>Last: {formatRelativeTime(stats.lastRequest)}</span>
                            </div>
                        </>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-4">
                {isRelayActive && (
                    <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <ArrowRightLeft className="h-3 w-3" />
                        <span className="hidden sm:inline font-semibold">Relaying to:</span>
                        <span className="max-w-[150px] truncate font-medium" title={forwardUrl || ''}>
                            {forwardUrl}
                        </span>
                    </div>
                )}
                <div className="w-px h-3 bg-border/50" />
                <span className="opacity-50">v1.0.0</span>
            </div>
        </div>
    )
}
