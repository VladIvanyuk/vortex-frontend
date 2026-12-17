"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

import { loginSchema, type LoginFormValues } from "../schemas/login.schema";
import { AuthField } from "./auth-field";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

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

          <AuthField
            {...register("password")}
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            label="Пароль"
            icon={LockKeyhole}
            error={errors.password?.message}
            endAdornment={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-white/60 hover:bg-transparent hover:text-white"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </Button>
            }
          />

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl bg-white font-semibold text-black hover:bg-white/90"
          >
            {isSubmitting ? "Проверка..." : "Войти"}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
