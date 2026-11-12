import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET() {
  const stats = db.getAdminStats();
  return NextResponse.json({ stats });
}

