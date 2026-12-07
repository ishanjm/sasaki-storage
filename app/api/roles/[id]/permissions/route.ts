import { NextResponse } from 'next/server';
import { authorizeRequest, handleAuthError } from '@/lib/apiAuth';
import { RolePermissionEnum } from '@/types/permission';
import { assignPermissionsToRole } from '@/services/roleService';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await authorizeRequest(request, RolePermissionEnum.update);
    const { id } = await context.params;
    const { permissionIds } = await request.json();
    const role = await assignPermissionsToRole(Number(id), permissionIds || []);
    return NextResponse.json({ role });
  } catch (error) {
    return handleAuthError(error);
  }
}
