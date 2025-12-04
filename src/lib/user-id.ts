'use client'

/**
 * User identification utility for browser-based webhook isolation.
 * Each browser gets a unique userId stored in localStorage.
 */

const USER_ID_KEY = 'webhookInspectorUserId'

/**
 * Generates a simple UUID v4
 */
function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0
        const v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
    })
}

/**
 * Gets the current user's ID from localStorage, or generates a new one if it doesn't exist.
 * This provides browser-based isolation for webhooks.
 */
export function getUserId(): string {
    if (typeof window === 'undefined') {
        // Server-side rendering - return empty string
        return ''
    }

    let userId = localStorage.getItem(USER_ID_KEY)

    if (!userId) {
        userId = generateUUID()
        localStorage.setItem(USER_ID_KEY, userId)
    }

    return userId
}

/**
 * Clears the user ID from localStorage (useful for testing)
 */
export function clearUserId(): void {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(USER_ID_KEY)
    }
}
