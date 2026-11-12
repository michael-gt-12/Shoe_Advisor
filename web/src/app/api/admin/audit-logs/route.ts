import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET() {
  const auditLogs = db.getAuditLogs();
  return NextResponse.json({ auditLogs });
}

