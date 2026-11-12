import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const feedback = await db.getFeedbackList();
  return NextResponse.json({ feedback });
}
