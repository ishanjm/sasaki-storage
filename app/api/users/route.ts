import { NextResponse } from 'next/server';
import { authorizeRequest, handleAuthError } from '@/lib/apiAuth';
import { UserPermission } from '@/types/permission';
import { getAllUsers, createUser } from '@/services/userService';

export async function GET(request: Request) {
  try {
    await authorizeRequest(request, UserPermission.read);
    const users = await getAllUsers();
    return NextResponse.json({ users });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    await authorizeRequest(request, UserPermission.create);
    const body = await request.json();
    const user = await createUser(body);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleAuthError(error);
  }
}
