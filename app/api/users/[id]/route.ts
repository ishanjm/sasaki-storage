import { NextResponse } from 'next/server';
import { authorizeRequest, handleAuthError } from '@/lib/apiAuth';
import { UserPermission } from '@/types/permission';
import { getUserById, updateUser, deleteUser } from '@/services/userService';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await authorizeRequest(request, UserPermission.read);
    const { id } = await context.params;
    const user = await getUserById(Number(id));
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json({ user });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await authorizeRequest(request, UserPermission.update);
    const { id } = await context.params;
    const body = await request.json();

    if (body.status === 'active') {
      const existing = await getUserById(Number(id));
      if (!existing) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      if (!(existing as any).isEmailVerified) {
        return NextResponse.json(
          { error: 'Cannot approve user before email verification.' },
          { status: 400 }
        );
      }
    }

    const user = await updateUser(Number(id), body);
    return NextResponse.json({ user });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await authorizeRequest(request, UserPermission.delete);
    const { id } = await context.params;
    const result = await deleteUser(Number(id));
    return NextResponse.json(result);
  } catch (error) {
    return handleAuthError(error);
  }
}
