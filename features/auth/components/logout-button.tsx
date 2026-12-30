"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { logoutMutationOptions } from "../api/logout.mutation";

export function LogoutButton() {
  const queryClient = useQueryClient();
  const mutation = useMutation(logoutMutationOptions);
  const isLoggingOut = mutation.isPending || mutation.isSuccess;

  async function handleLogout() {
    try {
      await mutation.mutateAsync();
    } catch {
      toast.error("Не удалось выйти из аккаунта. Попробуйте ещё раз.");
      return;
    }

    queryClient.clear();
    window.location.replace("/login");
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 px-5"
      disabled={isLoggingOut}
      onClick={handleLogout}
    >
      {isLoggingOut ? "Выходим…" : "Выйти"}
    </Button>
  );
}
