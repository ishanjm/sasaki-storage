"use client";

import { useMemo, useCallback } from 'react';
import { useAppSelector } from '../store/hooks';

export function usePermission() {
  const user = useAppSelector((state) => state.auth.user);

  const isAdmin = useMemo(() => {
    return user?.role?.toLowerCase().trim() === 'admin';
  }, [user?.role]);

  const userPermissions = useMemo<string[]>(() => {
    return user?.permissions || [];
  }, [user?.permissions]);

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!user) return false;
      if (isAdmin) return true;
      if (userPermissions.includes('*')) return true;
      return userPermissions.includes(permission.trim());
    },
    [user, isAdmin, userPermissions]
  );

  const hasAnyPermission = useCallback(
    (permissionsList: string[]): boolean => {
      if (!user) return false;
      if (isAdmin) return true;
      if (userPermissions.includes('*')) return true;
      if (!permissionsList || permissionsList.length === 0) return true;
      return permissionsList.some((p) => hasPermission(p));
    },
    [user, isAdmin, userPermissions, hasPermission]
  );

  const hasAllPermissions = useCallback(
    (permissionsList: string[]): boolean => {
      if (!user) return false;
      if (isAdmin) return true;
      if (userPermissions.includes('*')) return true;
      if (!permissionsList || permissionsList.length === 0) return true;
      return permissionsList.every((p) => hasPermission(p));
    },
    [user, isAdmin, userPermissions, hasPermission]
  );

  return {
    user,
    isAdmin,
    permissions: userPermissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
}
