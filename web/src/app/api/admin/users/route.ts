import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function GET() {
  const users = db.getUsers();
  return NextResponse.json({ users });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, isVerified, role } = body;

    const user = db.updateUser(userId, {
      ...(isVerified !== undefined && { isVerified }),
      ...(role && { role })
    });

    return NextResponse.json({ user, success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update user' }, { status: 500 });
  }
}

