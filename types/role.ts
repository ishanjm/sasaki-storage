export interface RoleUser {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  avatar?: string | null;
  status?: string;
}

export interface Role {
  id: number;
  name: string;
  displayName: string;
  description?: string | null;
  isSystem: boolean;
  userCount?: number;
  users?: RoleUser[];
  permissions?: any[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRoleInput {
  name: string;
  displayName: string;
  description?: string;
  isSystem?: boolean;
}

export interface UpdateRoleInput {
  displayName?: string;
  description?: string;
}
