import { mutationOptions } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";

export type RegisterInput = {
  nickname: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type RegisteredUser = {
  id: number;
  email: string;
  nickname: string;
};

export const registerMutationOptions = mutationOptions<RegisteredUser, Error, RegisterInput>({
  mutationFn: async (data) => {
    const response = await apiClient.post<RegisteredUser>("/auth/register", data);
    return response.data;
  },
});
