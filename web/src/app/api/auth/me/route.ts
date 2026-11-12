import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET(request: Request) {
  // Check headers or cookies for user ID; default to the active demo user Michael ('u-1')
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId') || 'u-1';

  const user = db.getUserById(userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const profile = db.getProfile(user.id);

  return NextResponse.json({
    user,
    profile
  });
}

