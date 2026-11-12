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
    const {
      userId = 'u-1',
      brand,
      model,
      category,
      referencePriceEtb,
      imageUrl,
      cloudinaryPublicId,
      description,
      typicalActivities
    } = body;

    // Strict validation: Image is required ("no image, no submission")
    if (!imageUrl || !imageUrl.trim()) {
      return NextResponse.json({ error: 'A shoe photograph is strictly required for review.' }, { status: 400 });
    }

    if (!brand || !brand.trim() || !model || !model.trim()) {
      return NextResponse.json({ error: 'Shoe brand and model name are required.' }, { status: 400 });
    }

    if (!description || !description.trim()) {
      return NextResponse.json({ error: 'Please provide a brief description of the shoe and its materials.' }, { status: 400 });
    }

    const submission = await db.createSubmission(userId, {
      brand: brand.trim(),
      model: model.trim(),
      category: category?.trim() || 'Casual Sneakers',
      referencePriceEtb: referencePriceEtb ? Number(referencePriceEtb) : 3000,
      imageUrl: imageUrl.trim(),
      cloudinaryPublicId: cloudinaryPublicId || undefined,
      description: description.trim(),
      typicalActivities: Array.isArray(typicalActivities) && typicalActivities.length > 0 ? typicalActivities : ['Daily wear']
    });

    return NextResponse.json({ submission, success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to submit shoe model' }, { status: 500 });
  }
}
