import { beforeEach, describe, expect, jest, test } from "@jest/globals";

import type { serverGet } from "@/lib/api/server";

const mockGetCookie = jest.fn<(name: string) => { value: string } | undefined>();

jest.mock("next/headers", () => ({
  cookies: async () => ({ get: mockGetCookie }),
}));

const request = jest.fn<typeof serverGet>();
jest.doMock("@/lib/api/server", () => ({ serverGet: request }));

type UserApi = typeof import("../api/get-current-user");
const { getCurrentUser } = jest.requireActual<UserApi>("../api/get-current-user");
const user = { id: 1, email: "player@example.com", nickname: "Vortex" };

describe("Получение текущего пользователя на сервере", () => {
  beforeEach(() => {
    request.mockReset();
    mockGetCookie.mockReset().mockReturnValue({ value: "session" });
  });

  test("без cookie возвращает гостя и пропускает запрос", async () => {
    mockGetCookie.mockReturnValue(undefined);

    await expect(getCurrentUser()).resolves.toEqual({ status: "guest" });
    expect(request).not.toHaveBeenCalled();
  });

  test("с пустой cookie пропускает запрос", async () => {
    mockGetCookie.mockReturnValue({ value: "" });

    await expect(getCurrentUser()).resolves.toEqual({ status: "guest" });
    expect(request).not.toHaveBeenCalled();
  });

  test("передаёт токен текущего запроса и возвращает только поля пользователя", async () => {
    request.mockResolvedValue(Response.json({ ...user, extra: "лишнее поле" }));

    await expect(getCurrentUser()).resolves.toEqual({ status: "authenticated", user });
    expect(mockGetCookie).toHaveBeenCalledWith("vortex_session");
    expect(request).toHaveBeenCalledWith("/auth/me", "session");
  });

  test("при 401 возвращает гостя", async () => {
    request.mockResolvedValue(new Response(null, { status: 401 }));

    await expect(getCurrentUser()).resolves.toEqual({ status: "guest" });
  });

  test.each([403, 500, 502])("при статусе %i возвращает ошибку", async (status) => {
    request.mockResolvedValue(new Response(null, { status }));

    await expect(getCurrentUser()).resolves.toEqual({ status: "error" });
  });

  test("отличает сетевой сбой от отсутствия сессии", async () => {
    request.mockRejectedValue(new TypeError("Сервер недоступен"));

    await expect(getCurrentUser()).resolves.toEqual({ status: "error" });
  });

  test("отклоняет некорректный JSON при статусе 200", async () => {
    request.mockResolvedValue(new Response("<html>"));

    await expect(getCurrentUser()).resolves.toEqual({ status: "error" });
  });

  test("отклоняет ответ без никнейма при статусе 200", async () => {
    request.mockResolvedValue(Response.json({ id: user.id, email: user.email }));

    await expect(getCurrentUser()).resolves.toEqual({ status: "error" });
  });
});
