import { NextResponse } from 'next/server';
import { authorizeRequest, handleAuthError } from '@/lib/apiAuth';
import { getUserById } from '@/services/userService';

export async function GET(request: Request) {
  try {
    const authContext = await authorizeRequest(request);
    const user = await getUserById(authContext.id);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        ...user.toJSON(),
        permissions: authContext.permissions,
      },
    });
  } catch (error) {
    return handleAuthError(error);
  }
}
