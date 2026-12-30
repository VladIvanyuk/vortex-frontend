import { afterEach, expect, jest, test } from "@jest/globals";
import { toast } from "sonner";

import { redirectToLogin, showSessionExpiryNotice } from "../utils/session-expiry";

function setup(path: string) {
  const location = {
    href: new URL(path, "http://localhost").href,
    replace: jest.fn(),
  };
  const replaceState = jest.fn((_state: unknown, _title: string, url: URL) => {
    location.href = url.href;
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location, history: { replaceState } },
  });
  const warning = jest.spyOn(toast, "warning").mockReturnValue(1);
  return { location, replaceState, warning };
}

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

test("перенаправляет на вход и показывает предупреждение один раз после загрузки", () => {
  const { location, replaceState, warning } = setup("/");

  redirectToLogin();
  expect(location.replace).toHaveBeenCalledTimes(1);
  expect(location.replace).toHaveBeenCalledWith("/login?session=expired");
  expect(warning).not.toHaveBeenCalled();

  location.href = "http://localhost/login?session=expired&lang=ru#form";
  showSessionExpiryNotice();
  showSessionExpiryNotice();

  expect(replaceState).toHaveBeenCalledTimes(1);
  expect(location.href).toBe("http://localhost/login?lang=ru#form");
  expect(warning).toHaveBeenCalledTimes(1);
  expect(warning).toHaveBeenCalledWith("Сессия истекла. Войдите снова.");
});

test.each(["/login", "/login?session=other", "/?session=expired"])(
  "не меняет адрес и не показывает предупреждение на %s",
  (path) => {
    const { warning, replaceState } = setup(path);
    showSessionExpiryNotice();
    expect(warning).not.toHaveBeenCalled();
    expect(replaceState).not.toHaveBeenCalled();
  },
);
