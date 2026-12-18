import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/features/auth/components/forms/login-form";

export const metadata: Metadata = {
  title: "Вход | VORTEX",
};

export default function LoginPage() {
  return (
    <>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Нет аккаунта?{" "}
        <Link
          href="/register"
          className="rounded-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          Зарегистрироваться
        </Link>
      </p>
    </>
  );
}
