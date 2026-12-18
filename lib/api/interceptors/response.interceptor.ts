import axios from "axios";

import { ApiError } from "../api-error";

type ApiErrorResponse = {
  statusCode: number;
  message: string | string[];
  error: string;
  code?: string;
};

export function handleResponseError(error: unknown): never {
  if (axios.isCancel(error) || !axios.isAxiosError<ApiErrorResponse>(error)) {
    throw error;
  }

  if (!error.response) {
    throw new ApiError("Не удалось получить ответ от сервера. Проверьте подключение к сети.");
  }

  const { status, data } = error.response;
  if (status >= 500) {
    throw new ApiError("Ошибка сервера. Попробуйте позже.", status);
  }

  const messages = Array.isArray(data?.message) ? data.message : [data?.message];
  const message = messages.find((item) => typeof item === "string" && item.trim());
  const code = typeof data?.code === "string" ? data.code : undefined;
  throw new ApiError(message?.trim() || "Не удалось выполнить запрос.", status, code);
}
