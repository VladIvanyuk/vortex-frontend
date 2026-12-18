"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";

import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../../schemas/forgot-password.schema";
import { AuthField } from "../fields/auth-field";

export function ForgotPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isReady },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit() {
    toast.info("Формат адреса верный. Отправка писем пока не подключена.");
  }

  return (
    <form className="mt-6 text-left" method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
      <fieldset disabled={!isReady} className="min-w-0">
        <FieldGroup className="gap-6">
          <AuthField
            {...register("email")}
            id="recovery-email"
            type="email"
            autoComplete="email"
            label="Электронная почта"
            aria-describedby="recovery-description"
            icon={Mail}
            error={errors.email?.message}
          />
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl bg-login text-base font-bold text-white hover:bg-login-hover"
          >
            {isSubmitting ? "Проверка..." : "Отправить ссылку"}
          </Button>
        </FieldGroup>
      </fieldset>
    </form>
  );
}
