import { expect, test } from "@jest/globals";

import { ApiError } from "@/lib/api/api-error";
import { getRegistrationErrorField } from "../utils/get-registration-error-field";

test.each([
  { code: "EMAIL_ALREADY_EXISTS", field: "email" },
  { code: "NICKNAME_ALREADY_EXISTS", field: "nickname" },
])("Определяет поле $field по коду независимо от текста ошибки", ({ code, field }) => {
  const error = new ApiError("Значение занято", 409, code);
  expect(getRegistrationErrorField(error)).toBe(field);
});

test.each([
  { scenario: "код отсутствует", error: new ApiError("Никнейм уже занят", 409) },
  {
    scenario: "код неизвестен",
    error: new ApiError("Никнейм уже занят", 409, "OTHER"),
  },
  {
    scenario: "статус не соответствует коду",
    error: new ApiError("Никнейм уже занят", 400, "NICKNAME_ALREADY_EXISTS"),
  },
  { scenario: "сервер вернул ошибку", error: new ApiError("Ошибка сервера", 500) },
  { scenario: "произошёл сбой сети", error: new ApiError("Нет ответа") },
  { scenario: "получена обычная ошибка", error: new Error("Никнейм уже занят") },
  {
    scenario: "статус и код совпали у ошибки другого типа",
    error: Object.assign(new Error("Значение занято"), {
      status: 409,
      code: "EMAIL_ALREADY_EXISTS",
    }),
  },
])("Не привязывает ошибку к полю, если $scenario", ({ error }) => {
  expect(getRegistrationErrorField(error)).toBeUndefined();
});
