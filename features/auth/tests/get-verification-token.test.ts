import { expect, test } from "@jest/globals";

import { getVerificationToken } from "../utils/get-verification-token";

const token = "Ab".repeat(20) + "_-A";

test("Извлекает из ссылки весь токен Base64URL с сохранением регистра", () => {
  const fragment = new URL(`https://vortex.example.test/verify-email#token=${token}`).hash;

  expect(getVerificationToken(fragment)).toBe(token);
});

test.each([
  ["фрагмент пуст", ""],
  ["параметр token отсутствует", "#tab=email"],
  ["токен пуст", "#token="],
  ["токен слишком короткий", `#token=${token.slice(1)}`],
  ["токен слишком длинный", `#token=${token}A`],
  ["в токене есть недопустимый символ", `#token=${token.slice(1)}+`],
  ["в конце токена есть пробел", `#token=${token}%20`],
  ["параметр token указан дважды", `#token=${token}&token=${token}`],
])("Отклоняет ссылку, если %s", (_scenario, fragment) => {
  expect(getVerificationToken(fragment)).toBeNull();
});
