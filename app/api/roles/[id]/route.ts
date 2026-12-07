import { NextResponse } from 'next/server';
import { authorizeRequest, handleAuthError } from '@/lib/apiAuth';
import { RolePermissionEnum } from '@/types/permission';
import { getRoleById, updateRole, deleteRole } from '@/services/roleService';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await authorizeRequest(request, RolePermissionEnum.read);
    const { id } = await context.params;
    const role = await getRoleById(Number(id));
    if (!role) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }
    return NextResponse.json({ role });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await authorizeRequest(request, RolePermissionEnum.update);
    const { id } = await context.params;
    const body = await request.json();
    const role = await updateRole(Number(id), body);
    return NextResponse.json({ role });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await authorizeRequest(request, RolePermissionEnum.delete);
    const { id } = await context.params;
    const result = await deleteRole(Number(id));
    return NextResponse.json(result);
  } catch (error) {
    return handleAuthError(error);
  }
}
