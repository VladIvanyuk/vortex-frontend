import { mutationOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";

export type VerifyEmailInput = {
  token: string;
};

export const verifyEmailMutationOptions = mutationOptions<void, Error, VerifyEmailInput>({
  retry: false,
  mutationFn: async (data) => {
    await apiClient.post<void>("/auth/verify-email", data);
  },
});
