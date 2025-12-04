import { HttpMethod } from '@/types/webhook'

export function getMethodColor(method: HttpMethod): string {
    const colors: Record<HttpMethod, string> = {
        GET: 'bg-blue-500',
        POST: 'bg-green-500',
        PUT: 'bg-yellow-500',
        DELETE: 'bg-red-500',
        PATCH: 'bg-purple-500',
        HEAD: 'bg-gray-500',
        OPTIONS: 'bg-gray-400',
    }
    return colors[method] || 'bg-gray-500'
}

export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString)
    const now = new Date()
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

    if (seconds < 60) return `${seconds}s ago`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
}

export function formatJson(json: string): string {
    try {
        const parsed = JSON.parse(json)
        return JSON.stringify(parsed, null, 2)
    } catch {
        return json
    }
}

export function copyToClipboard(text: string): Promise<void> {
    return navigator.clipboard.writeText(text)
}

export function getWebhookUrl(webhookId: string): string {
    if (typeof window === 'undefined') return ''
    return `${window.location.origin}/api/webhook/${webhookId}`
}
export function getWebhookRelayUrl(relayUrl: string, webhookId: string): string {
    if (typeof window === 'undefined') return ''
    return `${relayUrl}/${webhookId}`
}