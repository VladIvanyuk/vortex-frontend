import { afterEach, expect, jest, test } from "@jest/globals";
import { MutationObserver, QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/api-error";
import { apiClient } from "@/lib/api/client";
import { verifyEmailMutationOptions } from "../api/verify-email.mutation";

const baseURL = "https://api.example.test/api/v1";
const input = { token: "A".repeat(43) };
const { adapter, baseURL: originalURL } = apiClient.defaults;
const client = new QueryClient({
  defaultOptions: { mutations: { retry: 1, retryDelay: 0 } },
});

afterEach(() => {
  client.clear();
  apiClient.defaults.adapter = adapter;
  apiClient.defaults.baseURL = originalURL;
});

function setup(respond: () => Promise<Response>) {
  apiClient.defaults.baseURL = baseURL;
  apiClient.defaults.adapter = "fetch";
  const fetchMock = jest.spyOn(globalThis, "fetch").mockImplementation(respond);
  const mutation = new MutationObserver(client, verifyEmailMutationOptions);
  return { mutation, fetchMock };
}

test("Отправляет токен в JSON через POST и принимает пустой ответ 204", async () => {
  const { mutation, fetchMock } = setup(async () => new Response(null, { status: 204 }));

  const result = mutation.mutate(input);

  expect(mutation.getCurrentResult().isPending).toBe(true);
  await expect(result).resolves.toBeUndefined();
  expect(mutation.getCurrentResult().isSuccess).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const request = new Request(...fetchMock.mock.calls[0]);
  expect(request.url).toBe(`${baseURL}/auth/verify-email`);
  expect(request.method).toBe("POST");
  expect(request.headers.get("content-type")).toMatch(/^application\/json\b/i);
  await expect(request.json()).resolves.toEqual(input);
});

test.each([400, 500])("Передаёт ошибку HTTP %i без повторной отправки", async (status) => {
  const { mutation, fetchMock } = setup(async () => Response.json({}, { status }));
  const result = mutation.mutate(input);

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({ status });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("Передаёт сетевую ошибку без повторной отправки", async () => {
  const { mutation, fetchMock } = setup(async () => {
    throw new TypeError("Failed to fetch");
  });
  const result = mutation.mutate(input);

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({ status: undefined });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
