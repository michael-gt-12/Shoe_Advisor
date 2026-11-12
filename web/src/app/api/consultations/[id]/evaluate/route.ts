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
    const { brand, model, priceEtb, whereBought, notes, photos } = body;

    if (!brand || !model || !priceEtb) {
      return NextResponse.json({ error: 'Brand, model, and price are required' }, { status: 400 });
    }

    if (!photos || photos.length === 0) {
      return NextResponse.json({ error: 'Please upload at least one photo of the shoe' }, { status: 400 });
    }

    let consultation = db.getConsultationById(id);
    if (!consultation) {
      consultation = db.createConsultation('u-1', 'evaluation', `${brand} ${model}`);
    }

    const evaluation = await AIService.evaluateShoe({
      consultationId: consultation.id,
      brand,
      model,
      userPriceEtb: Number(priceEtb),
      whereBought,
      notes,
      photos
    });

    db.saveEvaluation(evaluation);

    return NextResponse.json({
      evaluation,
      consultationId: consultation.id
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Evaluation failed' }, { status: 500 });
  }
}

