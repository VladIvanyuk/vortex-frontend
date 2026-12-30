import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "../api/get-current-user";
import { LogoutButton } from "./logout-button";

export async function AccountStatus() {
  const result = await getCurrentUser();

  if (result.status === "authenticated") {
    return (
      <div className="grid min-w-0 justify-items-center gap-3">
        <p className="min-w-0 text-muted-foreground">
          Вы вошли как{" "}
          <bdi className="font-bold wrap-anywhere text-foreground">{result.user.nickname}</bdi>
        </p>
        <LogoutButton />
      </div>
    );
  }

  if (result.status === "error") {
    return (
      <form action="/" method="get" className="grid justify-items-center gap-3">
        <p role="alert" className="text-destructive">
          Не удалось проверить сессию
        </p>
        <Button type="submit" variant="outline" className="h-11 px-5">
          Повторить попытку
        </Button>
      </form>
    );
  }

  return (
    <nav aria-label="Аккаунт" className="flex flex-col gap-3 sm:flex-row">
      <Link
        href="/login"
        className={buttonVariants({ className: "h-11 px-6 text-base font-bold" })}
      >
        Войти
      </Link>
      <Link
        href="/register"
        className={buttonVariants({ variant: "outline", className: "h-11 px-6 text-base" })}
      >
        Зарегистрироваться
      </Link>
    </nav>
  );
}
