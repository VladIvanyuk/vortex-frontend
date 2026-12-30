import { expect, jest, test } from "@jest/globals";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";

import type { getCurrentUser } from "../api/get-current-user";

const currentUser = jest.fn<typeof getCurrentUser>();
jest.doMock("../api/get-current-user", () => ({ getCurrentUser: currentUser }));
const { AccountStatus } = jest.requireActual<typeof import("../components/account-status")>(
  "../components/account-status",
);

test("гостю доступны вход и регистрация", async () => {
  currentUser.mockResolvedValueOnce({ status: "guest" });

  const html = renderToStaticMarkup(await AccountStatus());

  expect(html).toMatch(/<a[^>]*href="\/login"[^>]*>Войти<\/a>/);
  expect(html).toMatch(/<a[^>]*href="\/register"[^>]*>Зарегистрироваться<\/a>/);
  expect(html).not.toContain("Вы вошли как");
  expect(html).not.toContain("Выйти");
  expect(html).not.toContain('role="alert"');
});

test("после входа показывает никнейм и скрывает почту и ссылки гостя", async () => {
  const user = { id: 1, nickname: "Игрок<42>", email: "player@example.com" };
  currentUser.mockResolvedValueOnce({ status: "authenticated", user });

  const html = renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>{await AccountStatus()}</QueryClientProvider>,
  );

  expect(html).toContain("Игрок&lt;42&gt;");
  expect(html).toMatch(/<button[^>]*type="button"[^>]*>Выйти<\/button>/);
  expect(html).not.toContain(user.email);
  expect(html).not.toContain('href="/login"');
  expect(html).not.toContain('href="/register"');
});

test("при сбое предлагает повторно загрузить главную без перехода ко входу", async () => {
  currentUser.mockResolvedValueOnce({ status: "error" });

  const html = renderToStaticMarkup(await AccountStatus());

  expect(html).toContain('role="alert"');
  expect(html).toContain("Не удалось проверить сессию");
  expect(html).not.toContain("Выйти");
  expect(html).toMatch(/<form(?=[^>]*action="\/")(?=[^>]*method="get")[^>]*>/);
  expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Повторить попытку<\/button>/);
  expect(html).not.toContain('href="/login"');
  expect(html).not.toContain('href="/register"');
});
