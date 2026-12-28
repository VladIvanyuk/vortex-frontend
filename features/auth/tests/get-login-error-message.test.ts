import { expect, test } from "@jest/globals";

import { ApiError } from "@/lib/api/api-error";
import { getLoginErrorMessage } from "../utils/get-login-error-message";

test.each([
  [401, "INVALID_CREDENTIALS", "Неверная почта или пароль"],
  [403, "EMAIL_NOT_VERIFIED", "Подтвердите электронную почту для входа"],
] as const)("Выбирает сообщение по HTTP %i и коду %s", (status, code, message) => {
  const error = new ApiError("Текст сервера изменился", status, code);

  expect(getLoginErrorMessage(error)).toBe(message);
});

test.each([
  ["отказ по Origin", new ApiError("Forbidden resource", 403)],
  ["неизвестный код", new ApiError("Отказ", 403, "UNKNOWN")],
  ["код не соответствует статусу", new ApiError("Отказ", 401, "EMAIL_NOT_VERIFIED")],
  ["ошибка сервера", new ApiError("Сбой", 500)],
  ["нет соединения", new ApiError("Нет связи")],
  ["неожиданная ошибка", new Error("Внутренние сведения")],
] as const)("Возвращает общее сообщение, если причина — %s", (_, error) => {
  expect(getLoginErrorMessage(error)).toBe("Не удалось войти. Попробуйте ещё раз.");
});
