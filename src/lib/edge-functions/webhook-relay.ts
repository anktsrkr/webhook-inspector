/**
 * Webhook Relay Edge Function Template
 * This function receives webhooks and stores them in the Supabase database
 */

export const WEBHOOK_RELAY_FUNCTION_CODE = `import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const pathParts = url.pathname.split('/').filter(Boolean)
    
    // Find 'webhook-relay' in the path and extract ID and extra path
    // Expected format: /webhook-relay/{id} or /webhook-relay/{id}/extra/path
    const relayIndex = pathParts.findIndex(part => part === 'webhook-relay')
    
    if (relayIndex === -1 || relayIndex + 1 >= pathParts.length) {
      return new Response(
        JSON.stringify({ error: 'Invalid webhook URL format. Expected: /webhook-relay/{id}' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    const webhook_id = pathParts[relayIndex + 1]
    const extraPath = pathParts.slice(relayIndex + 2).join('/')
    const path = extraPath ? '/' + extraPath : ''

    if (!webhook_id) {
      return new Response(
        JSON.stringify({ error: 'webhook_id is required in the URL path' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    // Check if webhook exists and has relay enabled
    const { data: webhook, error: fetchError } = await supabase
      .from('webhooks')
      .select('is_relayed')
      .eq('id', webhook_id)
      .single()

    if (fetchError || !webhook) {
      return new Response(
        JSON.stringify({ error: 'Webhook not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!webhook.is_relayed) {
      return new Response(
        JSON.stringify({ error: 'Relay not enabled for this webhook' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    let body = null
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      try {
        body = await req.text()
      } catch (e) {
        console.error('Error reading body:', e)
      }
    }

    const headers: Record<string, string> = {}
    req.headers.forEach((value, key) => {
      if (!key.toLowerCase().includes('authorization') && !key.toLowerCase().includes('cookie')) {
        headers[key] = value
      }
    })

    const queryParams: Record<string, string> = {}
    url.searchParams.forEach((value, key) => {
      queryParams[key] = value
    })

    const ip_address = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
    const size = body ? new TextEncoder().encode(body).length : 0

    const { error: insertError } = await supabase
      .from('requests')
      .insert({
        webhook_id,
        method: req.method,
        headers,
        body,
        query_params: queryParams,
        ip_address,
        size,
        path,
      })

    if (insertError) {
      console.error('Error inserting request:', insertError)
      return new Response(
        JSON.stringify({ error: 'Failed to store request' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    await supabase
      .from('webhooks')
      .update({ last_request_at: new Date().toISOString() })
      .eq('id', webhook_id)

    return new Response(
      JSON.stringify({ success: true, message: 'Webhook received', webhook_id }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})`;

