import { NextResponse } from 'next/server';

export async function GET() {
    // Check if running on Vercel
    const isVercel = !!process.env.VERCEL;

    return NextResponse.json({ isVercel });
}
