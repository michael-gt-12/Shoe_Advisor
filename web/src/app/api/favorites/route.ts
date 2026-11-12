import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'u-1';
  const favorites = await db.getFavorites(userId);
  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId = 'u-1', consultationId, recommendationId, evaluationId, title, priceRange, brand, model } = body;

    if (!consultationId || !title) {
      return NextResponse.json({ error: 'consultationId and title are required' }, { status: 400 });
    }

    const favorite = await db.addFavorite(userId, {
      consultationId,
      recommendationId,
      evaluationId,
      title,
      priceRange: priceRange || 'ETB',
      brand,
      model
    });

    return NextResponse.json({ favorite, success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save favorite' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userId = searchParams.get('userId') || 'u-1';

    if (!id) {
      return NextResponse.json({ error: 'Favorite id is required' }, { status: 400 });
    }

    const success = await db.removeFavorite(id, userId);
    return NextResponse.json({ success });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to remove favorite' }, { status: 500 });
  }
}
