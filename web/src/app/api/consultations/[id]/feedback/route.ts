import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { isHelpful, messageId, userId = 'u-1' } = body;

    const fb = db.addFeedback({
      userId,
      consultationId: id,
      messageId,
      isHelpful: Boolean(isHelpful)
    });

    return NextResponse.json({ success: true, feedback: fb });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Feedback recording failed' }, { status: 500 });
  }
}

