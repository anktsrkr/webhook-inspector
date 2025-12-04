# Webhook Inspector

A modern, open-source webhook inspection tool built with Next.js 16, Supabase, and TypeScript. Capture, inspect, and debug HTTP requests in real-time.

## Features

- 🔗 Generate unique webhook URLs instantly
- 📊 Capture all HTTP request details (headers, body, query params)
- 🔄 Real-time request updates
- 🎨 Modern, responsive UI with dark mode support
- 🔍 Detailed request viewer with syntax highlighting
- 💾 Persistent storage with Supabase

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project ([Create one for free](https://supabase.com))

### Installation

1. Clone or download this repository:

```bash
git clone <your-repo-url>
cd webhooks
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### First-Time Setup

When you run the app for the first time, you'll be automatically redirected to a setup page where you can configure your Supabase credentials:

- **Supabase Project URL**: Found in your Supabase project settings under API
- **Supabase Anon Key**: Also found in your Supabase project settings under API

After entering your credentials, the app will save them to `.env.local` and you'll be ready to start capturing webhooks!

### Database Setup

Run the SQL schema in your Supabase project to create the necessary tables:

```sql
-- See supabase_schema.sql for the complete schema
```

## Usage

1. Click "Generate New URL" to create a unique webhook endpoint
2. Send HTTP requests to your generated URL
3. View all captured requests in real-time
4. Click on any request to see detailed information

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS + Shadcn UI
- **State Management**: Zustand
- **Language**: TypeScript

## Deploying to Vercel

### Quick Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/webhook-inspector)

### Manual Deployment

1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket)

2. Import your repository in Vercel:
   - Go to [vercel.com/new](https://vercel.com/new)
   - Select your repository
   - Click "Import"

3. Configure Environment Variables:
   - In the deployment settings, add the following environment variables:
     - `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
   - Get these values from your Supabase project settings (API section)

4. Deploy:
   - Click "Deploy"
   - Wait for the build to complete

5. Database Setup:
   - Run the SQL schema from `supabase_schema.sql` in your Supabase SQL editor

**Note**: The setup page will automatically detect when running on Vercel and show instructions instead of the configuration form, since Vercel uses a read-only filesystem.

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
