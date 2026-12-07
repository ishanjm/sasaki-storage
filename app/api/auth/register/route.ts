import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { initDatabase } from '@/config/database';
import { User } from '@/models';
import { createUser } from '@/services/userService';
import { sendVerificationEmail } from '@/lib/mailer';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export async function POST(request: Request) {
  try {
    await initDatabase();
    const { firstname, lastname, email, password, phoneNumber, address } = await request.json();

    if (!firstname || !lastname || !email || !password) {
      return NextResponse.json(
        { error: 'First name, last name, email, and password are required' },
        { status: 400 }
      );
    }

    // First registered user becomes admin (active + verified); subsequent users require email verification + admin approval
    const userCount = await User.count();
    const isFirstUser = userCount === 0;
    const role = isFirstUser ? 'admin' : 'user';
    const status = isFirstUser ? 'active' : 'pending';

    const user = await createUser({
      firstname,
      lastname,
      email,
      password,
      phoneNumber,
      address,
      role,
      status,
    });

    if (isFirstUser) {
      await User.update({ isEmailVerified: true }, { where: { id: (user as any).id } });
      return NextResponse.json(
        { user, message: 'Admin registration successful.' },
        { status: 201 }
      );
    }

    await User.update({ isEmailVerified: false }, { where: { id: (user as any).id } });

    const token = jwt.sign(
      { id: (user as any).id, email: (user as any).email, purpose: 'verify-email' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const origin = request.headers.get('origin') || undefined;
    await sendVerificationEmail(email, firstname, token, origin);

    return NextResponse.json(
      {
        user,
        message: 'Registration successful. Please check your email to verify your account.',
      },
      { status: 201 }
    );
  } catch (error: any) {
    const status = error.message?.includes('already exists') ? 409 : 500;
    return NextResponse.json({ error: error.message || 'Registration failed' }, { status });
  }
}
