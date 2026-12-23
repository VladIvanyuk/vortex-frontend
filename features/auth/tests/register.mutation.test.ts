import { afterEach, expect, jest, test } from "@jest/globals";
import { MutationObserver, QueryClient } from "@tanstack/react-query";

import { registerSchema } from "@/features/auth/schemas/register.schema";
import { ApiError } from "@/lib/api/api-error";
import { apiClient } from "@/lib/api/client";
import { registerMutationOptions, type RegisterInput } from "../api/register.mutation";

const baseURL = "https://api.example.test/api/v1";
const input: RegisterInput = {
  nickname: "Vortex",
  email: "player@example.com",
  password: " test password ",
  confirmPassword: " test password ",
};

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
  const mutation = new MutationObserver(client, registerMutationOptions);
  return { mutation, fetchMock };
}

test("Отправляет четыре поля в JSON и возвращает созданного пользователя", async () => {
  const user = { id: 1, nickname: input.nickname, email: input.email };
  const { mutation, fetchMock } = setup(async () => Response.json(user, { status: 201 }));
  const values = registerSchema.parse({
    ...input,
    nickname: "  Vortex  ",
    email: "  player@example.com  ",
  });

  const result = mutation.mutate(values);

  expect(mutation.getCurrentResult().isPending).toBe(true);
  await expect(result).resolves.toEqual(user);
  expect(mutation.getCurrentResult().isSuccess).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const request = new Request(...fetchMock.mock.calls[0]);
  expect(request.url).toBe(`${baseURL}/auth/register`);
  expect(request.method).toBe("POST");
  expect(request.headers.get("content-type")).toMatch(/^application\/json\b/i);
  await expect(request.json()).resolves.toEqual(input);
});

test.each([
  { status: 409, code: "EMAIL_ALREADY_EXISTS", message: "Электронная почта уже используется" },
  { status: 409, code: "NICKNAME_ALREADY_EXISTS", message: "Никнейм уже занят" },
  { status: 400, code: undefined, message: "Пароли не совпадают" },
  { status: 400, code: undefined, message: ["Введите никнейм", "Введите пароль ещё раз"] },
])("Возвращает ошибку «$message» при HTTP $status", async ({ status, code, message }) => {
  const error = status === 409 ? "Conflict" : "Bad Request";
  const { mutation, fetchMock } = setup(async () =>
    Response.json({ statusCode: status, code, message, error }, { status }),
  );

  const result = mutation.mutate(input);

  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({
    status,
    code,
    message: Array.isArray(message) ? message[0] : message,
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("Не повторяет регистрацию при сетевой ошибке", async () => {
  const { mutation, fetchMock } = setup(async () => {
    throw new TypeError("Failed to fetch");
  });

  await expect(mutation.mutate(input)).rejects.toMatchObject({
    name: "ApiError",
    status: undefined,
    message: "Не удалось получить ответ от сервера. Проверьте подключение к сети.",
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test.each([
  {
    status: 500,
    body: { message: "Ошибка при хешировании пароля" },
    expected: "Ошибка сервера. Попробуйте позже.",
  },
  { status: 400, body: { message: [" ", null, "Введите никнейм"] }, expected: "Введите никнейм" },
  { status: 400, body: null, expected: "Не удалось выполнить запрос." },
  { status: 409, body: { message: [] }, expected: "Не удалось выполнить запрос." },
  { status: 409, body: { code: 123, message: "Конфликт" }, expected: "Конфликт" },
])("Обрабатывает ответ HTTP $status с телом $body", async ({ status, body, expected }) => {
  const { mutation, fetchMock } = setup(async () => Response.json(body, { status }));

  await expect(mutation.mutate(input)).rejects.toMatchObject({
    name: "ApiError",
    status,
    code: undefined,
    message: expected,
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
