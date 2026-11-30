import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't retry 4xx errors (401/403/404/422); retry network/server errors once.
      retry: (count, error) =>
        !(error instanceof ApiError && error.status && error.status < 500) && count < 1,
    },
  },
});
