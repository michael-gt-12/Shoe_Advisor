import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'u-1';
  const consultations = db.getConsultations(userId);
  return NextResponse.json({ consultations });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'u-1', mode = 'discovery', title } = body;

    const consultation = db.createConsultation(userId, mode, title);

    // If it's a discovery consultation, initialize with helpful assistant greeting if requested
    if (mode === 'discovery') {
      const user = db.getUserById(userId);
      const profile = db.getProfile(userId);
      db.addMessage(consultation.id, {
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

