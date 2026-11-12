import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const users = await db.getUsers();
  return NextResponse.json({ users });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, isVerified, role } = body;

    const user = await db.updateUser(userId, {
      ...(isVerified !== undefined && { isVerified }),
      ...(role && { role })
    });

    return NextResponse.json({ user, success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update user' }, { status: 500 });
  }
}
