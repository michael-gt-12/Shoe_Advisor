import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'u-1';
  const profile = await db.getProfile(userId);
  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'u-1', ...updates } = body;

    const profile = await db.updateProfile(userId, updates);
    return NextResponse.json({ profile, success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Profile update failed' }, { status: 500 });
  }
}
