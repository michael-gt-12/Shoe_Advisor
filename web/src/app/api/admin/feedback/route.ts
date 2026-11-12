import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET() {
  const feedback = db.getFeedbackList();
  return NextResponse.json({ feedback });
}

