import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  let submissions = await db.getSubmissions();
  if (userId) {
    submissions = submissions.filter((s: any) => s.userId === userId);
  }
  return NextResponse.json({ submissions });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'u-1', brand, model, category, referencePriceEtb } = body;

    if (!brand || !model) {
      return NextResponse.json({ error: 'Brand and model are required' }, { status: 400 });
    }

    const submission = await db.createSubmission(userId, {
      brand,
      model,
      category,
      referencePriceEtb: referencePriceEtb ? Number(referencePriceEtb) : undefined
    });

    return NextResponse.json({ submission, success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to submit shoe model' }, { status: 500 });
  }
}
