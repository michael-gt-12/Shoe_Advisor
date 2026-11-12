import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AIService } from '@/lib/services/ai-service';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { content, userId = 'u-1' } = body;

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    const consultation = await db.getConsultationById(id);
    if (!consultation) {
      return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
    }

    const userMsg = await db.addMessage(id, {
      sender: 'user',
      content: content.trim()
    });

    const history = await db.getMessages(id);
    const profile = await db.getProfile(userId);

    const { assistantReply, recommendations, contextState } = await AIService.processDiscoveryMessage({
      consultationId: id,
      userMessage: content,
      history,
      userProfile: {
        shoeSize: profile.shoeSize,
        footWidth: profile.footWidth,
        archType: profile.archType,
        budgetFrom: profile.budgetFrom,
        budgetTo: profile.budgetTo
      }
    });

    const assistantMsg = await db.addMessage(id, {
      sender: 'assistant',
      content: assistantReply,
      recommendations,
      contextState
    });

    return NextResponse.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      contextState
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to process message' }, { status: 500 });
  }
}
