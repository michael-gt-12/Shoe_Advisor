import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const consultation = await db.getConsultationById(id);

  if (!consultation) {
    return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
  }

  const messages = await db.getMessages(id);
  const evaluation = await db.getEvaluation(id);

  return NextResponse.json({
    consultation,
    messages,
    evaluation
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'u-1';

  const success = await db.deleteConsultation(id, userId);

  if (!success) {
    return NextResponse.json(
      { error: 'Consultation not found or already deleted' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Consultation, uploaded photos, and related evaluation records deleted permanently.'
  });
}
