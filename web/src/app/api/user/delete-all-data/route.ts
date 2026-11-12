import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'u-1' } = body;

    const success = await db.deleteAllUserData(userId);

    return NextResponse.json({
      success,
      message: 'All consultation records, messages, and uploaded photo assets permanently deleted.'
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Data wipe failed' }, { status: 500 });
  }
}
