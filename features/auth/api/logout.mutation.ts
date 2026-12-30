import { mutationOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";

export const logoutMutationOptions = mutationOptions<void, Error, void>({
  networkMode: "always",
  retry: false,
  gcTime: 0,
  mutationFn: async () => {
    await apiClient.post<void>("/auth/logout", undefined, {
      withCredentials: true,
      timeout: 10_000,
      validateStatus: (status) => status === 204,
    });
  },
});
