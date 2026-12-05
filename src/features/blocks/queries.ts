import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/store/authStore';
import { hasPermission } from '../auth/policies/permissions';
import { getBlocks } from './api/blocksApi';

// Keep server-side block status changes visible without requiring logout/login.
const BLOCKS_REFRESH_INTERVAL_MS = 5_000;

// Blocks of the logged-in user's client.
export function useBlocks() {
  const clientId = useAuth((s) => s.user?.clientId);
  const permissions = useAuth((s) => s.user?.permissions);
  return useQuery({
    queryKey: ['blocks', clientId],
    queryFn: () => getBlocks(clientId!),
    enabled: !!clientId,
    select: (blocks) => blocks.filter((block) => hasPermission(permissions, block.id, 'read')),
    staleTime: 5 * 60_000,
    refetchInterval: BLOCKS_REFRESH_INTERVAL_MS,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}
