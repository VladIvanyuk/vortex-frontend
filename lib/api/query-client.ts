import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { ApiError } from "./api-error";

function retryQuery(failureCount: number, error: Error) {
  if (failureCount > 0 || !(error instanceof ApiError)) return false;

  return error.status === undefined || [500, 502, 503, 504].includes(error.status);
}

export function createQueryClient(onSessionExpired: () => void) {
  let sessionExpired = false;

  function handleError(error: Error) {
    if (sessionExpired || !(error instanceof ApiError)) return;
    if (error.status !== 401 || error.code !== "UNAUTHORIZED") return;

    sessionExpired = true;
    client.clear();
    onSessionExpired();
  }

  const client = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: { retry: retryQuery },
      mutations: { retry: false },
    },
  });

  return client;
}
