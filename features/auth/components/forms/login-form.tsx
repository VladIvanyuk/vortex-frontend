"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

import { loginSchema, type LoginFormValues } from "../../schemas/login.schema";
import { AuthField } from "../fields/auth-field";
import { PasswordField } from "../fields/password-field";

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isReady },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit() {
    toast.success("Данные прошли проверку. Вход пока не подключён.");
  }

  return (
    <form className="mt-8" method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
      <fieldset disabled={!isReady} className="min-w-0">
        <FieldGroup className="gap-6">
          <AuthField
            {...register("email")}
            id="email"
            type="email"
            autoComplete="email"
            label="Электронная почта"
            icon={Mail}
            error={errors.email?.message}
          />

          <div className="grid gap-2">
            <PasswordField
              {...register("password")}
              id="password"
              autoComplete="current-password"
              label="Пароль"
              error={errors.password?.message}
            />
            <Link
              href="/forgot-password"
              className="justify-self-end rounded-sm text-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Забыли пароль?
            </Link>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl bg-login text-base font-bold text-white hover:bg-login-hover"
          >
            {isSubmitting ? "Проверка..." : "Войти"}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
