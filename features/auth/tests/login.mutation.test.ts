import { afterEach, expect, jest, test } from "@jest/globals";
import { MutationObserver, QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/api-error";
import { apiClient } from "@/lib/api/client";
import { loginMutationOptions } from "../api/login.mutation";
import { loginSchema } from "../schemas/login.schema";

const baseURL = "https://api.example.test/api/v1";
const input = { email: "player@example.com", password: " test password " };
const { adapter, baseURL: originalURL } = apiClient.defaults;
const client = new QueryClient();

afterEach(() => {
  client.clear();
  apiClient.defaults.adapter = adapter;
  apiClient.defaults.baseURL = originalURL;
});

function setup(respond: () => Promise<Response>) {
  apiClient.defaults.baseURL = baseURL;
  apiClient.defaults.adapter = "fetch";
  const fetchMock = jest.spyOn(globalThis, "fetch").mockImplementation(respond);
  const mutation = new MutationObserver(client, loginMutationOptions);
  return { mutation, fetchMock };
}

test("Отправляет почту и пароль с поддержкой cookie и принимает пустой ответ 204", async () => {
  const { mutation, fetchMock } = setup(async () => new Response(null, { status: 204 }));
  const values = loginSchema.parse({ ...input, email: "  player@example.com  " });

  const result = mutation.mutate(values);

  expect(mutation.getCurrentResult().isPending).toBe(true);
  await expect(result).resolves.toBeUndefined();
  expect(mutation.getCurrentResult().isSuccess).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const request = new Request(...fetchMock.mock.calls[0]);
  expect(request.url).toBe(`${baseURL}/auth/login`);
  expect(request.method).toBe("POST");
  expect(request.credentials).toBe("include");
  expect(request.headers.get("content-type")).toMatch(/^application\/json\b/i);
  await expect(request.json()).resolves.toEqual(input);
});

test.each([
  { status: 401, code: "INVALID_CREDENTIALS" },
  { status: 403, code: "EMAIL_NOT_VERIFIED" },
  { status: 403, code: undefined },
  { status: 500, code: undefined },
])("Передаёт отказ HTTP $status с кодом $code без повтора", async ({ status, code }) => {
  const { mutation, fetchMock } = setup(async () => Response.json({ code }, { status }));
  const result = mutation.mutate(input);

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({ status, code });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("При потере связи возвращает ошибку без повторной отправки пароля", async () => {
  const { mutation, fetchMock } = setup(async () => {
    throw new TypeError("Нет соединения");
  });

  await expect(mutation.mutate(input)).rejects.toBeInstanceOf(ApiError);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
