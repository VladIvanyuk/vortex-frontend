import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ForgotPasswordForm } from "@/features/auth/components/forms/forgot-password-form";

export const metadata: Metadata = {
  title: "Восстановление пароля | VORTEX",
};

export default function ForgotPasswordPage() {
  return (
    <div className="mt-8 text-center">
      <h2 className="text-2xl font-bold">Забыли пароль?</h2>
      <p id="recovery-description" className="mt-2 text-sm text-balance text-muted-foreground">
        Укажите адрес электронной почты, который вы использовали при регистрации.
      </p>
      <ForgotPasswordForm />
      <Link
        href="/login"
        className="mt-6 inline-flex items-center gap-2 rounded-sm text-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Вернуться ко входу
      </Link>
    </div>
  );
}
