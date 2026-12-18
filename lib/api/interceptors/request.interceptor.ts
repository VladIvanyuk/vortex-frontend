import type { InternalAxiosRequestConfig } from "axios";

export function validateBaseURL(config: InternalAxiosRequestConfig) {
  if (!config.baseURL) {
    throw new Error("Не задана переменная NEXT_PUBLIC_API_URL");
  }

  return config;
}
