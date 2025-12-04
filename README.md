# Webhook Inspector

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?style=flat&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?style=flat&logo=supabase)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A modern, open-source webhook inspection tool built with Next.js 16, Supabase, and TypeScript. Capture, inspect, and debug HTTP requests in real-time with a beautiful, responsive interface.

🌐 **[Live Demo](https://webhooksinspector.vercel.app/)** - Try it now!

## ✨ Features

- 🔗 **Instant Webhook URLs** - Generate unique webhook endpoints in seconds
- 📊 **Complete Request Capture** - Headers, body, query params, and metadata
- 🔄 **Real-time Updates** - See incoming requests instantly with live updates
- 🎨 **Modern UI** - Beautiful, responsive interface with dark mode support
- 🔍 **Detailed Inspector** - Syntax highlighting and formatted JSON/XML viewing
- 💾 **Persistent Storage** - All requests saved to Supabase PostgreSQL
- 🚀 **Dual Deployment Modes** - Direct API or Edge Function routing
- 🔁 **Webhook Forwarding** - Forward captured requests to other endpoints
- 🛡️ **Type-Safe** - Built with TypeScript for reliability

## 🚀 Quick Start

### Deploy to Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/anktsrkr/webhook-inspector)

### Local Development

#### Prerequisites

- Node.js 18+ installed
- A Supabase account and project ([Create one for free](https://supabase.com))

#### Installation

1. Clone the repository:

```bash
git clone https://github.com/anktsrkr/webhook-inspector.git
cd webhook-inspector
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

#### First-Time Setup

On first run, you'll be redirected to a setup page to configure your Supabase credentials:

- **Supabase Project URL**: Found in your Supabase project settings → API
- **Supabase Anon Key**: Also in project settings → API

The app will save these to `.env.local` for local development.

#### Database Setup

Run the SQL schema in your Supabase SQL editor:

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of [`supabase_schema.sql`](./supabase_schema.sql)
4. Execute the query

## 📖 Usage

1. **Generate a Webhook URL** - Click "Generate New URL" to create a unique endpoint
2. **Send Requests** - Use the generated URL in your webhooks, APIs, or testing tools
3. **View in Real-time** - Watch requests appear instantly in the dashboard
4. **Inspect Details** - Click any request to view headers, body, and metadata
5. **Forward Requests** (Optional) - Configure forwarding to relay webhooks to other endpoints

## 🏗️ Deployment Modes

Webhook Inspector supports two deployment architectures:

### 1. Direct API Mode (Default)
Requests go directly to Next.js API routes:
```
Webhook → /api/webhooks/[id] → Supabase
```

### 2. Edge Function Mode
Requests route through Supabase Edge Functions:
```
Webhook → Supabase Edge Function → Supabase Database
```

**Edge Function Benefits:**
- Lower latency for geographically distributed webhooks
- Independent scaling from your Next.js app
- Can handle requests even if your app is down

To enable Edge Function mode, deploy the function using the setup wizard in the app.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

## 🚢 Deploying to Vercel

### Quick Deploy

Use the button above or manually:

1. Push your code to GitHub
2. Import in Vercel: [vercel.com/new](https://vercel.com/new)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

### Post-Deployment

1. Run the SQL schema from `supabase_schema.sql` in your Supabase SQL editor
2. Visit your deployed app to complete the setup wizard
3. (Optional) Deploy Edge Functions for enhanced routing

## 📁 Project Structure

```
webhook-inspector/
├── src/
│   ├── app/              # Next.js app router pages
│   │   ├── api/          # API routes for webhook capture
│   │   ├── setup/        # Setup wizard and deployment
│   │   └── page.tsx      # Main dashboard
│   ├── components/       # React components
│   │   └── ui/           # Shadcn UI components
│   ├── lib/              # Utilities and helpers
│   │   └── supabase/     # Supabase client & management
│   └── types/            # TypeScript type definitions
├── supabase_schema.sql   # Database schema
└── package.json
```

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Database powered by [Supabase](https://supabase.com/)
- UI components from [Shadcn UI](https://ui.shadcn.com/)

## 📧 Support

If you have any questions or run into issues, please [open an issue](https://github.com/anktsrkr/webhook-inspector/issues) on GitHub.

---

Made with ❤️ by [Ankit Sarkar](https://github.com/anktsrkr)
