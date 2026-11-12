import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const consultation = db.getConsultationById(id);

  if (!consultation) {
    return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
  }

  const messages = db.getMessages(id);
  const evaluation = db.getEvaluation(id);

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

  const success = db.deleteConsultation(id, userId);

  if (!success) {
    return NextResponse.json(
      { error: 'Consultation not found or already deleted' },
      { status: 404 }
    );
  }

  // FR-085: Confirms completion only after required database/asset deletion succeed
  return NextResponse.json({
    success: true,
    message: 'Consultation, uploaded photos, and related evaluation records deleted permanently.'
  });
}

