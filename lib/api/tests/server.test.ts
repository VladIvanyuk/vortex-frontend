import { beforeEach, describe, expect, jest, test } from "@jest/globals";

import { serverGet } from "../server";

describe("Серверные GET-запросы к API", () => {
  beforeEach(() => {
    jest.replaceProperty(process, "env", {
      ...process.env,
      API_INTERNAL_URL: "http://localhost:3001/api/v1/",
    });
  });

  test("сохраняет префикс API и передаёт только cookie сессии", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(new Response());

    await serverGet("/auth/me", "token; other=value");

    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("http://localhost:3001/api/v1/auth/me");
    expect(options).toEqual({
      cache: "no-store",
      redirect: "error",
      signal: expect.any(AbortSignal),
      headers: { Cookie: "vortex_session=token%3B%20other%3Dvalue" },
    });
  });

  test("не переносит сессию из предыдущего запроса", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(new Response());

    await serverGet("/auth/me", "first");
    await serverGet("/auth/me", "second");
    await serverGet("/auth/me");

    expect(fetchMock.mock.calls.map(([, options]) => options?.headers)).toEqual([
      { Cookie: "vortex_session=first" },
      { Cookie: "vortex_session=second" },
      {},
    ]);
  });

  test.each([401, 500])("возвращает ответ со статусом %i без изменений", async (status) => {
    const response = new Response(null, { status });
    jest.spyOn(globalThis, "fetch").mockResolvedValue(response);

    await expect(serverGet("/auth/me")).resolves.toBe(response);
  });

  test.each(["  ", "/api/v1", "file:///api/v1"])(
    "отклоняет некорректный адрес «%s» до отправки запроса",
    async (address) => {
      process.env.API_INTERNAL_URL = address;
      const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(new Response());

      await expect(serverGet("/auth/me")).rejects.toThrow();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});
