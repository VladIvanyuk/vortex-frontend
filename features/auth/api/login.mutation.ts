import { mutationOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import type { LoginFormValues } from "../schemas/login.schema";

export const loginMutationOptions = mutationOptions<void, Error, LoginFormValues>({
  retry: false,
  gcTime: 0,
  mutationFn: async (data) => {
    await apiClient.post<void>("/auth/login", data, { withCredentials: true });
  },
});
