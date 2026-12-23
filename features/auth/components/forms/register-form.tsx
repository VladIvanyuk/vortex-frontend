"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

import { registerMutationOptions } from "../../api/register.mutation";
import { registerSchema, type RegisterFormValues } from "../../schemas/register.schema";
import { getRegistrationErrorField } from "../../utils/get-registration-error-field";
import { AuthField } from "../fields/auth-field";
import { PasswordField } from "../fields/password-field";

export function RegisterForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isReady },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      nickname: "",
      password: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation({
    ...registerMutationOptions,
    onSuccess() {
      toast.success("Регистрация прошла успешно!");
    },
    onError(error) {
      const field = getRegistrationErrorField(error);
      if (field) {
        setError(field, { type: "server", message: error.message });
        return;
      }

      toast.error(error.message);
    },
  });

  function onSubmit(data: RegisterFormValues) {
    mutation.mutate(data);
  }

  return (
    <form className="mt-8" method="post" noValidate onSubmit={handleSubmit(onSubmit)}>
      <fieldset disabled={!isReady} className="min-w-0">
        <legend className="sr-only">Регистрация</legend>
        <FieldGroup className="gap-6">
          <AuthField
            {...register("nickname")}
            id="register-nickname"
            type="text"
            autoComplete="nickname"
            autoCapitalize="none"
            spellCheck={false}
            label="Никнейм"
            icon={User}
            error={errors.nickname?.message}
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
            disabled={isSubmitting || mutation.isPending}
            className="h-11 w-full rounded-xl bg-login text-base font-bold text-white hover:bg-login-hover"
          >
            {mutation.isPending ? "Регистрация" : "Зарегистрироваться"}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
