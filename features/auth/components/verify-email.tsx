"use client";

import { useMutation } from "@tanstack/react-query";
import { CircleAlert, LoaderCircle, Mail, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/api-error";

import { verifyEmailMutationOptions } from "../api/verify-email.mutation";
import { getVerificationToken } from "../utils/get-verification-token";

const views = {
  ready: {
    icon: Mail,
    color: "bg-info/10 text-info",
    title: "Подтверждение почты",
    description: "Нажмите кнопку, чтобы подтвердить адрес электронной почты.",
    action: "Подтвердить почту",
  },
  pending: {
    icon: LoaderCircle,
    color: "bg-warning/10 text-warning",
    title: "Подтверждаем почту",
    description: "Дождитесь ответа сервера.",
    action: "Подтверждаем…",
  },
  success: {
    icon: MailCheck,
    color: "bg-success/10 text-success",
    title: "Почта подтверждена",
    description: "Теперь можно перейти ко входу в аккаунт.",
    action: null,
  },
  invalid: {
    icon: CircleAlert,
    color: "bg-destructive/10 text-destructive",
    title: "Ссылка недействительна",
    description: "Проверьте ссылку в письме. Она могла устареть или уже быть использована.",
    action: null,
  },
  error: {
    icon: CircleAlert,
    color: "bg-destructive/10 text-destructive",
    title: "Не удалось подтвердить почту",
    description: "Попробуйте ещё раз.",
    action: "Повторить попытку",
  },
};

type VerifyEmailViewProps = {
  status: keyof typeof views;
  onConfirm?: () => void;
};

export function VerifyEmailView({ status, onConfirm }: VerifyEmailViewProps) {
  const { icon: Icon, color, title, description, action } = views[status];

  return (
    <div className="mt-8 border-t border-border pt-6 text-center">
      <div role="status">
        <div
          aria-hidden="true"
          className={`mx-auto grid size-12 place-items-center rounded-xl ${color}`}
        >
          <Icon className={status === "pending" ? "size-6 motion-safe:animate-spin" : "size-6"} />
        </div>
        <h2 className="mt-4 text-2xl font-bold">{title}</h2>
        <p className="mt-2 text-sm text-balance text-muted-foreground">{description}</p>
      </div>
      {action && (
        <Button
          type="button"
          onClick={onConfirm}
          disabled={!onConfirm || status === "pending"}
          className="mt-6 h-11 w-full rounded-xl text-base font-bold"
        >
          {action}
        </Button>
      )}
      <Link
        href="/login"
        className="mt-5 inline-block rounded-sm text-sm text-link underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        Перейти ко входу
      </Link>
    </div>
  );
}

export function VerifyEmail() {
  const [status, setStatus] = useState<keyof typeof views>("ready");

  const mutation = useMutation({
    ...verifyEmailMutationOptions,
    onSuccess() {
      setStatus("success");
    },
    onError(error) {
      setStatus(error instanceof ApiError && error.status === 400 ? "invalid" : "error");
    },
  });

  function handleConfirm() {
    const token = getVerificationToken(window.location.hash);
    if (!token) {
      setStatus("invalid");
      return;
    }

    setStatus("pending");

    mutation.mutate({
      token,
    });
  }

  return <VerifyEmailView status={status} onConfirm={handleConfirm} />;
}
