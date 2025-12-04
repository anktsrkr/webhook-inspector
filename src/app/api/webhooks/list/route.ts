import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/webhooks/list?userId=xxx
 * Retrieves all webhooks for a specific user (browser-based isolation)
 */
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const userId = searchParams.get('userId')

        if (!userId) {
            return NextResponse.json(
                { error: 'userId parameter is required' },
                { status: 400 }
            )
        }

        const supabase = await createClient()

        // Fetch all webhooks for this user
        const { data: webhooks, error: webhooksError } = await supabase
            .from('webhooks')
            .select('id, created_at, last_request_at, is_relayed, relay_url, forward_url')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })

        if (webhooksError) {
            console.error('Error fetching webhooks:', webhooksError)
            return NextResponse.json(
                { error: 'Failed to fetch webhooks' },
                { status: 500 }
            )
        }

        // For each webhook, get the count of requests
        const webhooksWithCounts = await Promise.all(
            webhooks.map(async (webhook) => {
                const { count, error: countError } = await supabase
                    .from('requests')
                    .select('*', { count: 'exact', head: true })
                    .eq('webhook_id', webhook.id)

                if (countError) {
                    console.error('Error counting requests:', countError)
                    return { ...webhook, request_count: 0 }
                }

                return { ...webhook, request_count: count || 0 }
            })
        )

        return NextResponse.json({ webhooks: webhooksWithCounts }, { status: 200 })
    } catch (error) {
        console.error('Unexpected error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
