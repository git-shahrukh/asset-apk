export interface User {
  id: string;
  name: string;
  email: string;
  roleName: string;
  roleSlug: string;
  clientId: string | null;
  permissions: unknown[];
}

export interface Session {
  token: string;
  refreshToken?: string;
  user: User;
  expiresAt: number;
}
