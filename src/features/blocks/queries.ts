import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/store/authStore';
import { getBlocks } from './api/blocksApi';

// Blocks of the logged-in user's client.
export function useBlocks() {
  const clientId = useAuth((s) => s.user?.clientId);
  return useQuery({
    queryKey: ['blocks', clientId],
    queryFn: () => getBlocks(clientId!),
    enabled: !!clientId,
    staleTime: 5 * 60_000,
  });
}
