import { NextResponse } from 'next/server';
import { authorizeRequest, handleAuthError } from '@/lib/apiAuth';
import { RolePermissionEnum } from '@/types/permission';
import { getAllPermissions } from '@/services/permissionService';

export async function GET(request: Request) {
  try {
    await authorizeRequest(request, RolePermissionEnum.read);
    const permissions = await getAllPermissions();
    return NextResponse.json({ permissions });
  } catch (error) {
    return handleAuthError(error);
  }
}
