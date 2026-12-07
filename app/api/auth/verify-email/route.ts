import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { initDatabase } from '@/config/database';
import { User } from '@/models';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export async function GET(request: NextRequest) {
  try {
    await initDatabase();
    const token = request.nextUrl.searchParams.get('token')?.trim();

    if (!token) {
      return NextResponse.json(
        { error: 'Verification token is required' },
        { status: 400 }
      );
    }

    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: number;
      email: string;
      purpose?: string;
    };

    if (decoded.purpose !== 'verify-email') {
      return NextResponse.json(
        { error: 'Invalid verification token' },
        { status: 400 }
      );
    }

    const user = await User.findByPk(decoded.id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if ((user as any).isEmailVerified) {
      return NextResponse.json({
        verified: true,
        message: 'Email is already verified. Waiting for admin approval.',
      });
    }

    await user.update({ isEmailVerified: true });

    return NextResponse.json({
      verified: true,
      message: 'Email verified successfully. Your account is now pending admin approval.',
    });
  } catch {
    return NextResponse.json(
      { error: 'Verification link is invalid or has expired.' },
      { status: 400 }
    );
  }
}
