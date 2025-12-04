import { create } from 'zustand'
import { WebhookRequest } from '@/types/webhook'

interface WebhookStore {
    webhookId: string | null
    requests: WebhookRequest[]
    selectedRequest: WebhookRequest | null
    searchQuery: string

    setWebhookId: (id: string) => void
    setRequests: (requests: WebhookRequest[]) => void
    addRequest: (request: WebhookRequest) => void
    setSelectedRequest: (request: WebhookRequest | null) => void
    setSearchQuery: (query: string) => void
    clearRequests: () => void
}

export const useWebhookStore = create<WebhookStore>((set) => ({
    webhookId: null,
    requests: [],
    selectedRequest: null,
    searchQuery: '',

    setWebhookId: (id) => set({ webhookId: id }),

    setRequests: (requests) => set({ requests }),

    addRequest: (request) => set((state) => ({
        requests: [request, ...state.requests].slice(0, 100) // Keep only last 100 requests
    })),

    setSelectedRequest: (request) => set({ selectedRequest: request }),

    setSearchQuery: (query) => set({ searchQuery: query }),

    clearRequests: () => set({ requests: [], selectedRequest: null }),
}))
