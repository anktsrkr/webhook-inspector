-- Create webhooks table
CREATE TABLE IF NOT EXISTS webhooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_request_at TIMESTAMPTZ,
  user_id TEXT,
  is_relayed BOOLEAN DEFAULT FALSE,
  relay_url TEXT,
  forward_url TEXT,
  forward_config JSONB DEFAULT '{}'::jsonb
);

-- Create requests table
CREATE TABLE IF NOT EXISTS requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_id UUID NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
  method TEXT NOT NULL,
  headers JSONB DEFAULT '{}'::jsonb,
  body TEXT,
  query_params JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  size INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  path TEXT,
  forwarded BOOLEAN DEFAULT FALSE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_requests_webhook_id ON requests(webhook_id);
CREATE INDEX IF NOT EXISTS idx_requests_created_at ON requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhooks_user_id ON webhooks(user_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_is_relayed ON webhooks(is_relayed);
CREATE INDEX IF NOT EXISTS idx_requests_forwarded ON requests(forwarded);

-- Enable Row Level Security (RLS)
ALTER TABLE webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all operations (since this is a public webhook service)
CREATE POLICY "Allow all operations on webhooks" ON webhooks
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations on requests" ON requests
  FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime for requests table
ALTER PUBLICATION supabase_realtime ADD TABLE requests;
