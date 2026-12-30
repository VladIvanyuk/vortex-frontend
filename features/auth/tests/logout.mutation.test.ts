import { afterEach, expect, jest, test } from "@jest/globals";
import { MutationObserver, onlineManager, QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/api-error";
import { apiClient } from "@/lib/api/client";
import { logoutMutationOptions } from "../api/logout.mutation";

const baseURL = "https://api.example.test/api/v1";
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
  const mutation = new MutationObserver(client, logoutMutationOptions);
  return { mutation, fetchMock };
}

test("Отправляет POST без тела с поддержкой cookie и принимает пустой ответ 204", async () => {
  const { mutation, fetchMock } = setup(async () => new Response(null, { status: 204 }));

  const result = mutation.mutate();

  expect(mutation.getCurrentResult().isPending).toBe(true);
  await expect(result).resolves.toBeUndefined();
  expect(mutation.getCurrentResult().isSuccess).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const request = new Request(...fetchMock.mock.calls[0]);
  expect(request.url).toBe(`${baseURL}/auth/logout`);
  expect(request.method).toBe("POST");
  expect(request.credentials).toBe("include");
  expect(request.body).toBeNull();
});

test.each([200, 403, 500])("При HTTP %i возвращает ошибку без повтора", async (status) => {
  const { mutation, fetchMock } = setup(async () => Response.json({}, { status }));
  const result = mutation.mutate();

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({ status });
  expect(mutation.getCurrentResult().isError).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("При потере связи возвращает ошибку без повторной отправки", async () => {
  const { mutation, fetchMock } = setup(async () => {
    throw new TypeError("Нет соединения");
  });

  await expect(mutation.mutate()).rejects.toBeInstanceOf(ApiError);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("В офлайн-режиме не откладывает выход до восстановления связи", async () => {
  jest.spyOn(onlineManager, "isOnline").mockReturnValue(false);
  const { mutation, fetchMock } = setup(async () => {
    throw new TypeError("Нет соединения");
  });

  const result = mutation.mutate();

  expect(mutation.getCurrentResult().isPaused).toBe(false);
  await expect(result).rejects.toBeInstanceOf(ApiError);
  expect(mutation.getCurrentResult().isError).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
