import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, agreeAiPrivacy } = body;

    if (!email || !password || !fullName) {
      return NextResponse.json({ error: 'Full name, email, and password are required' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const existing = db.getUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
    }

    const newUser = db.createUser({
      email,
      fullName,
      role: 'user',
      isVerified: true // Set verified for seamless onboarding demo
    });

    const profile = db.updateProfile(newUser.id, {
      fullName,
    });

    return NextResponse.json({
      user: newUser,
      profile,
      token: `jwt-${newUser.id}`
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Registration failed' }, { status: 500 });
  }
}

