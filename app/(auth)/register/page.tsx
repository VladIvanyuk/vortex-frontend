import type { Metadata } from "next";
import Link from "next/link";

import { RegisterForm } from "@/features/auth/components/forms/register-form";

export const metadata: Metadata = {
  title: "Регистрация | VORTEX",
};

export default function RegisterPage() {
  return (
    <>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Уже есть аккаунт?{" "}
        <Link
          href="/login"
          className="rounded-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          Войти
        </Link>
      </p>
    </>
  );
}
