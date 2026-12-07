import { NextResponse } from 'next/server';
import { authorizeRequest, handleAuthError } from '@/lib/apiAuth';
import { RolePermissionEnum } from '@/types/permission';
import { getAllRoles, createRole } from '@/services/roleService';

export async function GET(request: Request) {
  try {
    await authorizeRequest(request, RolePermissionEnum.read);
    const roles = await getAllRoles();
    return NextResponse.json({ roles });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    await authorizeRequest(request, RolePermissionEnum.create);
    const body = await request.json();
    const role = await createRole(body);
    return NextResponse.json({ role }, { status: 201 });
  } catch (error) {
    return handleAuthError(error);
  }
}
