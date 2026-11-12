import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, isGoogle, isGuest } = body;

    if (isGuest) {
      const guestUser = await db.createUser({
        email: `guest-${Date.now()}@shoeadvisor.local`,
        fullName: 'Guest User',
        role: 'guest',
        isVerified: true
      });
      const profile = await db.getProfile(guestUser.id);
      return NextResponse.json({
        user: guestUser,
        profile,
        token: `guest-token-${guestUser.id}`
      });
    }

    if (isGoogle) {
      let user = await db.getUserByEmail(email || 'google.user@example.com');
      if (!user) {
        user = await db.createUser({
          email: email || 'google.user@example.com',
          fullName: body.fullName || 'Google User',
          role: 'user',
          isVerified: true
        });
      }
      const profile = await db.getProfile(user.id);
      return NextResponse.json({
        user,
        profile,
        token: `jwt-${user.id}`
      });
    }

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    let user = await db.getUserByEmail(email);
    if (!user) {
      if (email.toLowerCase().includes('admin')) {
        user = await db.getUserById('u-admin');
      } else {
        user = await db.createUser({
          email,
          fullName: email.split('@')[0],
          role: 'user',
          isVerified: true
        });
      }
    }

    const profile = await db.getProfile(user!.id);

    return NextResponse.json({
      user,
      profile,
      token: `jwt-${user!.id}`
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Login failed' }, { status: 500 });
  }
}
