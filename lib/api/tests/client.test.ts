import { expect, jest, test } from "@jest/globals";
import axios, { type AxiosAdapter } from "axios";

import { apiClient as aliasClient } from "@/lib/api/client";
import { apiClient as relativeClient } from "../client";

function loadClient(baseURL?: string) {
  const env: NodeJS.ProcessEnv = { ...process.env };
  if (baseURL === undefined) {
    delete env.NEXT_PUBLIC_API_URL;
  } else {
    env.NEXT_PUBLIC_API_URL = baseURL;
  }

  // Клиент считывает базовый адрес один раз при загрузке модуля.
  jest.replaceProperty(process, "env", env);
  jest.resetModules();
  return jest.requireActual<typeof import("../client")>("../client").apiClient;
}

test("Импорт через псевдоним и относительный путь возвращает один экземпляр Axios", () => {
  expect(aliasClient).toBe(relativeClient);
});

test("Формирует путь входа на текущем сайте через Nginx", () => {
  const client = loadClient("/api/v1");

  expect(client.getUri({ url: "/auth/login" })).toBe("/api/v1/auth/login");
});

test("Сохраняет префикс API при завершающем слеше в базовом адресе", () => {
  const client = loadClient("https://api.example.test/api/v1/");

  expect(client.getUri({ url: "/auth/register" })).toBe(
    "https://api.example.test/api/v1/auth/register",
  );
});

test("Блокирует отправку запроса без адреса API", async () => {
  const client = loadClient();
  const adapter = jest.fn<AxiosAdapter>();

  const request = client.post("/auth/register", {}, { adapter });
  await expect(request).rejects.toThrow("NEXT_PUBLIC_API_URL");
  expect(adapter).not.toHaveBeenCalled();
});

test("Сохраняет признак отмены и не отправляет запрос", async () => {
  const client = loadClient("https://api.example.test/api/v1");
  const adapter = jest.fn<AxiosAdapter>();
  const signal = AbortSignal.abort();

  const request = client.get("/health", { adapter, signal });
  await expect(request.catch(axios.isCancel)).resolves.toBe(true);
  expect(adapter).not.toHaveBeenCalled();
});
