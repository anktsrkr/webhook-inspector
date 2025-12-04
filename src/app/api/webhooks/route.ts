import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient()

        // Get userId, isRelayed, relayUrl, forwardUrl, and forwardConfig from request body
        let userId: string | null = null
        let isRelayed: boolean = false
        let relayUrl: string | null = null
        let forwardUrl: string | null = null
        let forwardConfig: Record<string, unknown> = {}

        try {
            const body = await request.json()
            userId = body.userId || null
            isRelayed = body.isRelayed || false
            relayUrl = body.relayUrl || null
            forwardUrl = body.forwardUrl || null
            forwardConfig = body.forwardConfig || {}
        } catch {
            // If no body or invalid JSON, use defaults
        }

        // Create a new webhook entry with user_id, relay information, and forwarding config
        const { data, error } = await supabase
            .from('webhooks')
            .insert({
                user_id: userId,
                is_relayed: isRelayed,
                relay_url: relayUrl,
                forward_url: forwardUrl,
                forward_config: forwardConfig
            })
            .select()
            .single()

        if (error) {
            console.error('Error creating webhook:', error)
            return NextResponse.json(
                { error: 'Failed to create webhook' },
                { status: 500 }
            )
        }

        return NextResponse.json({ webhook: data }, { status: 201 })
    } catch (error) {
        console.error('Unexpected error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const supabase = await createClient()
        const body = await request.json()
        const { webhookId, forwardUrl, forwardConfig } = body

        if (!webhookId) {
            return NextResponse.json(
                { error: 'webhookId is required' },
                { status: 400 }
            )
        }

        // Update the webhook with new forwarding configuration
        const { data, error } = await supabase
            .from('webhooks')
            .update({
                forward_url: forwardUrl,
                forward_config: forwardConfig
            })
            .eq('id', webhookId)
            .select()
            .single()

        if (error) {
            console.error('Error updating webhook:', error)
            return NextResponse.json(
                { error: 'Failed to update webhook' },
                { status: 500 }
            )
        }

        return NextResponse.json({ webhook: data }, { status: 200 })
    } catch (error) {
        console.error('Unexpected error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}


export async function DELETE(request: NextRequest) {
    try {
        const supabase = await createClient()
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json(
                { error: 'Webhook ID is required' },
                { status: 400 }
            )
        }

        const { error } = await supabase
            .from('webhooks')
            .delete()
            .eq('id', id)

        if (error) {
            console.error('Error deleting webhook:', error)
            return NextResponse.json(
                { error: 'Failed to delete webhook' },
                { status: 500 }
            )
        }

        return NextResponse.json({ success: true }, { status: 200 })
    } catch (error) {
        console.error('Unexpected error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
