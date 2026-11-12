import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const catalog = await db.getCatalog();
  return NextResponse.json({ catalog });
}
