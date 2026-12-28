"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

import { loginMutationOptions } from "../../api/login.mutation";
import { loginSchema, type LoginFormValues } from "../../schemas/login.schema";
import { getLoginErrorMessage } from "../../utils/get-login-error-message";
import { AuthField } from "../fields/auth-field";
import { PasswordField } from "../fields/password-field";

export function LoginForm() {
  const router = useRouter();
  const mutation = useMutation(loginMutationOptions);
  const loginStarted = useRef(false);
  const isLoggingIn = mutation.isPending || mutation.isSuccess;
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

  function onSubmit(data: LoginFormValues) {
    if (loginStarted.current) return;

    loginStarted.current = true;
    mutation.mutate(data, {
      onSuccess() {
        router.replace("/");
      },
      onError(error) {
        loginStarted.current = false;
        toast.error(getLoginErrorMessage(error));
      },
    });
  }

  return (
    <form
      className="mt-8"
      method="post"
      onSubmit={(event) => handleSubmit(onSubmit)(event)}
      noValidate
    >
      <fieldset disabled={!isReady || isLoggingIn} className="min-w-0">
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
            disabled={isSubmitting || isLoggingIn}
            className="h-11 w-full rounded-xl bg-login text-base font-bold text-white hover:bg-login-hover"
          >
            {isLoggingIn ? "Входим..." : "Войти"}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
