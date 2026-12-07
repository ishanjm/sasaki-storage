import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { initDatabase } from '@/config/database';
import { User } from '@/models';
import { getPermissionsForRoleName } from '@/services/permissionService';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret';

export async function POST(request: Request) {
  try {
    await initDatabase();
    const cookieHeader = request.headers.get('cookie');
    const refreshCookie = cookieHeader
      ?.split('; ')
      .find((row) => row.startsWith('refreshToken='));
    const refreshToken = refreshCookie?.split('=')[1];

    if (!refreshToken) {
      return NextResponse.json({ error: 'Refresh token missing' }, { status: 401 });
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as any;
    const user = await User.findByPk(decoded.id, { attributes: { exclude: ['password'] } });

    if (!user || (user as any).status !== 'active') {
      return NextResponse.json({ error: 'User not found or inactive' }, { status: 401 });
    }

    const payload = {
      id: (user as any).id,
      email: (user as any).email,
      role: (user as any).role,
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
    const permissions = await getPermissionsForRoleName((user as any).role);

    const response = NextResponse.json({
      accessToken,
      user: {
        ...user.toJSON(),
        permissions,
      },
    });

    response.cookies.set('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60,
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
  }
}
