export interface Webhook {
    id: string
    created_at: string
    last_request_at: string | null
}

export interface WebhookRequest {
    id: string
    webhook_id: string
    method: string
    headers: Record<string, string>
    body: string | null
    query_params: Record<string, string>
    ip_address: string
    size: number
    created_at: string
    path?: string | null
    forwarded?: boolean
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'

