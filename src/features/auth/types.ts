export interface User {
  id: string;
  name: string;
  email: string;
  roleName: string;
  roleSlug: string;
  clientId: string | null;
  permissions: Permission[];
}

export type PermissionAction = 'create' | 'read' | 'update' | 'delete';

export interface Permission {
  resource: string;
  action: string[];
}

export interface Session {
  token: string;
  refreshToken?: string;
  user: User;
  expiresAt: number;
}
