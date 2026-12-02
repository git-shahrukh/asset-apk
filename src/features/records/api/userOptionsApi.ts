import { ApiError, api } from '../../../services/api/client';

const USERS_PATH = '/users/lists';

export interface Option { label: string; value: string }

export async function getUsers(clientId: string): Promise<Option[]> {
  const { data } = await api.get(USERS_PATH, { params: { client_id: clientId } });
  const rows = data?.users ?? data?.data ?? data?.records; // ADJUST: key that holds the array
  if (!Array.isArray(rows)) throw new ApiError('users/lists did not return an array');

  return rows.map((u: any) => ({
    label: `${u.first_name ?? ''} ${u.last_name ?? ''}`.trim() || u.name || u.email || `#${String(u.id).slice(0, 8)}`,
    value: String(u.id),
  }));
}
