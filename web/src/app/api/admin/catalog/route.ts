import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET() {
  const catalog = db.getCatalog();
  return NextResponse.json({ catalog });
}

