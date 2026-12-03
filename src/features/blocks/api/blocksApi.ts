import { api } from '../../../services/api/client';
import type { Block } from '../types';

const BLOCKS_PATH = '/blocks/lists';

interface RawBlock {
  id: string;
  singular_name: string;
  plural_name: string;
  icon: string;
  status: string;
  sortOrder: number;
  show_in_sidebar: string; // "true" / "false" as a string
}

// ---------- Blocks (only active + shown in sidebar, sorted) ----------
export async function getBlocks(clientId: string): Promise<Block[]> {
  const { data } = await api.get(BLOCKS_PATH, { params: { client_id: clientId } });
  return (data.blocks as RawBlock[])
    .filter((b) => b.status === 'active' && b.show_in_sidebar === 'true')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((b) => ({
      id: b.id,
      name: b.singular_name.trim(),
      pluralName: b.plural_name.trim(),
      icon: b.icon,
      sortOrder: b.sortOrder,
    }));
}
