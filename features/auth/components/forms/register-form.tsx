"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

import { registerSchema, type RegisterFormValues } from "../../schemas/register.schema";
import { AuthField } from "../fields/auth-field";
import { PasswordField } from "../fields/password-field";

export function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isReady },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit() {
    toast.success("Почта и пароли прошли проверку. Проверка никнейма и регистрация не подключены.");
  }

  return (
    <form className="mt-8" method="post" noValidate onSubmit={handleSubmit(onSubmit)}>
      <fieldset disabled={!isReady} className="min-w-0">
        <legend className="sr-only">Регистрация</legend>
        <FieldGroup className="gap-6">
          <AuthField
            id="register-nickname"
            name="nickname"
            type="text"
            autoComplete="nickname"
            autoCapitalize="none"
            spellCheck={false}
            label="Никнейм"
            icon={User}
            required
          />

          <AuthField
            {...register("email")}
            id="register-email"
            type="email"
            autoComplete="email"
            label="Электронная почта"
            icon={Mail}
            error={errors.email?.message}
          />

          <PasswordField
            {...register("password")}
            id="register-password"
            autoComplete="new-password"
            label="Пароль"
            error={errors.password?.message}
          />

          <PasswordField
            {...register("confirmPassword")}
            id="register-confirm-password"
            autoComplete="new-password"
            label="Повторите пароль"
            toggleLabel="повтор пароля"
            error={errors.confirmPassword?.message}
          />

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl bg-login text-base font-bold text-white hover:bg-login-hover"
          >
            Зарегистрироваться
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
