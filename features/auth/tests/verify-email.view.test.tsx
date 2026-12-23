import { expect, test } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";

import { VerifyEmailView } from "../components/verify-email";

test("Без обработчика кнопка подтверждения недоступна и не отправляет форму", () => {
  const html = renderToStaticMarkup(<VerifyEmailView status="ready" />);

  expect(html).toMatch(/<button(?=[^>]*type="button")(?=[^>]*disabled="")[^>]*>/);
  expect(html).toContain("Подтвердить почту");
});

test("Блокирует подтверждение до получения ответа", () => {
  const html = renderToStaticMarkup(<VerifyEmailView status="pending" onConfirm={() => {}} />);

  expect(html).toMatch(/<button[^>]*disabled=""/);
  expect(html).toContain('role="status"');
  expect(html).toContain("Подтверждаем почту");
});

test.each([
  ["Почта подтверждена", "success"],
  ["Ссылка недействительна", "invalid"],
] as const)("Показывает сообщение «%s» и ссылку на вход", (title, status) => {
  const html = renderToStaticMarkup(<VerifyEmailView status={status} />);

  expect(html).toContain(title);
  expect(html).toContain('href="/login"');
  expect(html).not.toContain("<button");
});

test("Предлагает повторить попытку после временной ошибки", () => {
  const html = renderToStaticMarkup(<VerifyEmailView status="error" onConfirm={() => {}} />);

  expect(html).toContain("Не удалось подтвердить почту");
  expect(html).toContain("Повторить попытку");
  expect(html).not.toMatch(/<button[^>]*disabled=""/);
});
