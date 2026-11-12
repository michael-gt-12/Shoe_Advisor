import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'u-1';
  const consultations = await db.getConsultations(userId);
  return NextResponse.json({ consultations });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'u-1', mode = 'discovery', title } = body;

    const consultation = await db.createConsultation(userId, mode, title);

    if (mode === 'discovery') {
      const user = await db.getUserById(userId);
      const profile = await db.getProfile(userId);
      await db.addMessage(consultation.id, {
        sender: 'assistant',
        content: `Hi ${user?.fullName.split(' ')[0] || 'there'}! I'm your Smart Shoe Advisor. Tell me what kind of shoes you're looking for, what you'll use them for, and your budget in Ethiopian Birr (ETB).`,
        contextState: {
          size: profile.shoeSize ? `${profile.shoeSize} (from profile)` : undefined,
          budget: profile.budgetTo ? `Up to ${profile.budgetTo.toLocaleString()} ETB` : undefined,
          footWidth: profile.footWidth || undefined,
          archType: profile.archType || undefined
        }
      });
    }

    return NextResponse.json({ consultation });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create consultation' }, { status: 500 });
  }
}
