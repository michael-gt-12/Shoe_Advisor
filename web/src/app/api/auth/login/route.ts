import { NextResponse } from 'next/server';
import { db } from '@/lib/storage/mock-db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, isGoogle, isGuest } = body;

    if (isGuest) {
      const guestUser = db.createUser({
        email: `guest-${Date.now()}@shoeadvisor.local`,
        fullName: 'Guest User',
        role: 'guest',
        isVerified: true
      });
      return NextResponse.json({
        user: guestUser,
        profile: db.getProfile(guestUser.id),
        token: `guest-token-${guestUser.id}`
      });
    }

    if (isGoogle) {
      let user = db.getUserByEmail(email || 'google.user@example.com');
      if (!user) {
        user = db.createUser({
          email: email || 'google.user@example.com',
          fullName: body.fullName || 'Google User',
          role: 'user',
          isVerified: true
        });
      }
      return NextResponse.json({
        user,
        profile: db.getProfile(user.id),
        token: `jwt-${user.id}`
      });
    }

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    let user = db.getUserByEmail(email);
    if (!user) {
      // For demo convenience, allow signing in as admin or creating user
      if (email.toLowerCase().includes('admin')) {
        user = db.getUserById('u-admin');
      } else {
        user = db.createUser({
          email,
          fullName: email.split('@')[0],
          role: 'user',
          isVerified: true
        });
      }
    }

    return NextResponse.json({
      user,
      profile: db.getProfile(user!.id),
      token: `jwt-${user!.id}`
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Login failed' }, { status: 500 });
  }
}

