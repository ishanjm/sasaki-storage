import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { initDatabase } from '../config/database';
import { getPermissionsForRoleName } from '../services/permissionService';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret';

export interface AuthenticatedUserContext {
  id: number;
  email: string;
  role: string;
  permissions: string[];
}

function extractToken(request: Request): { accessToken: string | null; refreshToken: string | null } {
  const authHeader = request.headers.get('authorization');
  let accessToken: string | null = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    accessToken = authHeader.substring(7);
  }

  const cookieHeader = request.headers.get('cookie');
  if (!accessToken && cookieHeader) {
    const tokenCookie = cookieHeader
      .split('; ')
      .find((row) => row.startsWith('accessToken='));
    if (tokenCookie) {
      accessToken = tokenCookie.split('=')[1];
    }
  }

  let refreshToken: string | null = null;
  if (cookieHeader) {
    const refreshCookie = cookieHeader
      .split('; ')
      .find((row) => row.startsWith('refreshToken='));
    if (refreshCookie) {
      refreshToken = refreshCookie.split('=')[1];
    }
  }

  return { accessToken, refreshToken };
}

export async function authorizeRequest(
  request: Request,
  requiredPermission?: string
): Promise<AuthenticatedUserContext> {
  await initDatabase();

  const { accessToken, refreshToken } = extractToken(request);
  let decoded: any = null;

  if (accessToken) {
    try {
      decoded = jwt.verify(accessToken, JWT_SECRET) as any;
    } catch {
      // Invalid or expired access token
    }
  }

  if (!decoded && refreshToken) {
    try {
      decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as any;
    } catch {
      // Invalid or expired refresh token
    }
  }

  if (!decoded) {
    throw new Error('Unauthorized: Authentication required');
  }

  let userRole = decoded.role || 'user';
  let userId = decoded.id;
  let userEmail = decoded.email;

  if (userId || userEmail) {
    const { User } = await import('../models/User');
    const user = userId
      ? await User.findByPk(userId)
      : await User.findOne({ where: { email: userEmail } });

    if (!user) {
      throw new Error('Unauthorized: User no longer exists');
    }
    if ((user as any).status && (user as any).status !== 'active') {
      throw new Error('Forbidden: User account is not active');
    }

    userRole = (user as any).role || userRole;
    userId = (user as any).id || userId;
    userEmail = (user as any).email || userEmail;
  }

  const permissions = await getPermissionsForRoleName(userRole);

  const userContext: AuthenticatedUserContext = {
    id: userId,
    email: userEmail,
    role: userRole,
    permissions: permissions || [],
  };

  const isNormalizedAdmin =
    userRole.toLowerCase().trim() === 'admin' || userContext.permissions.includes('*');
  if (isNormalizedAdmin) {
    return userContext;
  }

  if (requiredPermission && !userContext.permissions.includes(requiredPermission.trim())) {
    throw new Error(`Forbidden: Missing required permission "${requiredPermission}"`);
  }

  return userContext;
}

export function handleAuthError(error: any) {
  const message = error?.message || 'Internal Server Error';
  if (message.startsWith('Unauthorized')) {
    return NextResponse.json({ error: message }, { status: 401 });
  }
  if (message.startsWith('Forbidden')) {
    return NextResponse.json({ error: message }, { status: 403 });
  }
  return NextResponse.json({ error: message }, { status: 500 });
}
