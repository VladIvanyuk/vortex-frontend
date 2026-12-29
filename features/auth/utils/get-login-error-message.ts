import { ApiError } from "@/lib/api/api-error";

export function getLoginErrorMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.status === 401 && error.code === "INVALID_CREDENTIALS") {
      return "Неверная почта или пароль";
    }

    if (error.status === 403 && error.code === "EMAIL_NOT_VERIFIED") {
      return "Подтвердите электронную почту для входа";
    }
  }

  return "Не удалось войти. Попробуйте ещё раз.";
}
