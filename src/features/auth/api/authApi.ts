import { ApiError, api } from '../../../services/api/client';
import type { Permission, Session, User } from '../types';

const LOGIN_PATH = '/auth/login';

// expiry_at = 60 → minutes. ADJUST to 1000 if your backend sends seconds.
const EXPIRY_UNIT_MS = 60_000;

// ---------- Raw API shapes (only the properties we read) ----------
interface RawUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  status: string;
  role: { name: string; slug: string } | null;
  client: { id: string } | null;
  permissions: unknown[] | null;
}

export async function login(username: string, password: string): Promise<Session> {
  // ADJUST: the body keys your backend expects (e.g. { email: username, password }).
  const { data } = await api.post(LOGIN_PATH, { username, password });
  const d = data.data;

  const token: string | undefined = d.token ?? d.accessToken ?? d.access_token; // ADJUST: token key
  if (!token) throw new ApiError('Login response did not include a token');

  const raw: RawUser = d.userData;
  if (raw.status !== 'active') throw new ApiError('Your account is not active');

  return {
    token,
    refreshToken: d.refreshToken,
    user: toUser(raw),
    expiresAt: Date.now() + d.expiry_at * EXPIRY_UNIT_MS,
  };
}

function toUser(u: RawUser): User {
  return {
    id: u.id,
    name: `${u.first_name} ${u.last_name}`.trim(),
    email: u.email,
    roleName: u.role?.name ?? '',
    roleSlug: u.role?.slug ?? '',
    clientId: u.client?.id ?? null,
    permissions: toPermissions(u.permissions),
  };
}

function toPermissions(value: unknown): Permission[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) return [];

    const permission = entry as { resource?: unknown; action?: unknown };
    if (typeof permission.resource !== 'string') return [];

    const actions = Array.isArray(permission.action)
      ? permission.action.filter((action): action is string => typeof action === 'string')
      : typeof permission.action === 'string' ? [permission.action] : [];

    return actions.length ? [{ resource: permission.resource, action: actions }] : [];
  });
}
