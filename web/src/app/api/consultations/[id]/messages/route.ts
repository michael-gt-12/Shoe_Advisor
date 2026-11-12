import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';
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

    const consultation = db.getConsultationById(id);
    if (!consultation) {
      return NextResponse.json({ error: 'Consultation not found' }, { status: 404 });
    }

    // 1. Add user message
    const userMsg = db.addMessage(id, {
      sender: 'user',
      content: content.trim()
    });

    // 2. Fetch history and user profile for context
    const history = db.getMessages(id);
    const profile = db.getProfile(userId);

    // 3. Process AI discovery logic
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

    // 4. Add assistant reply
    const assistantMsg = db.addMessage(id, {
      sender: 'assistant',
      content: assistantReply,
      recommendations,
      contextState
    });

    // Update title if needed
    if (contextState.purpose && (consultation.title.startsWith('New') || consultation.title.includes('discovery'))) {
      consultation.title = contextState.purpose;
    }

    return NextResponse.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      contextState
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to process message' }, { status: 500 });
  }
}

