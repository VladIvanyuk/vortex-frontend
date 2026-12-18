import { expect, test } from "@jest/globals";

import { ApiError } from "@/lib/api/api-error";
import { getRegistrationErrorField } from "../utils/get-registration-error-field";

test.each([
  { code: "EMAIL_ALREADY_EXISTS", field: "email" },
  { code: "NICKNAME_ALREADY_EXISTS", field: "nickname" },
])("maps a registration conflict to $field independently of its text", ({ code, field }) => {
  const error = new ApiError("Значение занято", 409, code);
  expect(getRegistrationErrorField(error)).toBe(field);
});

test.each([
  { scenario: "missing code", error: new ApiError("Никнейм уже занят", 409) },
  {
    scenario: "unknown code",
    error: new ApiError("Никнейм уже занят", 409, "OTHER"),
  },
  {
    scenario: "wrong status",
    error: new ApiError("Никнейм уже занят", 400, "NICKNAME_ALREADY_EXISTS"),
  },
  { scenario: "server failure", error: new ApiError("Ошибка сервера", 500) },
  { scenario: "network failure", error: new ApiError("Нет ответа") },
  { scenario: "ordinary error", error: new Error("Никнейм уже занят") },
  {
    scenario: "non-API error with matching status and code",
    error: Object.assign(new Error("Значение занято"), {
      status: 409,
      code: "EMAIL_ALREADY_EXISTS",
    }),
  },
])("keeps a general error for $scenario", ({ error }) => {
  expect(getRegistrationErrorField(error)).toBeUndefined();
});
