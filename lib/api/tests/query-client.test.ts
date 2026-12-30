import { expect, jest, test } from "@jest/globals";
import { MutationObserver } from "@tanstack/react-query";

import { ApiError } from "../api-error";
import { createQueryClient } from "../query-client";

const expired = new ApiError("Сессия истекла", 401, "UNAUTHORIZED");

test.each([1, 4, 10])(
  "при %i параллельных запросах завершает сессию один раз без повторов",
  async (count) => {
    const redirect = jest.fn();
    const client = createQueryClient(redirect);
    const clear = jest.spyOn(client, "clear");
    client.setQueryData(["profile"], { nickname: "Игрок" });
    const queryFn = jest.fn<() => Promise<void>>().mockRejectedValue(expired);

    const results = await Promise.allSettled(
      Array.from({ length: count }, (_, index) =>
        client.fetchQuery({ queryKey: ["private", index], queryFn, retryDelay: 0 }),
      ),
    );

    expect(results.every((result) => result.status === "rejected")).toBe(true);
    expect(queryFn).toHaveBeenCalledTimes(count);
    expect(clear).toHaveBeenCalledTimes(1);
    expect(client.getQueryCache().getAll()).toHaveLength(0);
    expect(redirect).toHaveBeenCalledTimes(1);
    expect(clear.mock.invocationCallOrder[0]).toBeLessThan(redirect.mock.invocationCallOrder[0]);
  },
);

test("ошибка мутации отменяет активное чтение и очищает оба кеша", async () => {
  const redirect = jest.fn();
  const client = createQueryClient(redirect);
  const aborted = jest.fn();
  const reading = client.fetchQuery({
    queryKey: ["profile"],
    queryFn: ({ signal }) =>
      new Promise<never>((_, reject) => {
        signal.addEventListener("abort", () => {
          aborted();
          reject(new Error("Чтение отменено"));
        });
      }),
  });
  const mutation = new MutationObserver(client, {
    mutationFn: async () => {
      throw expired;
    },
  });

  const results = await Promise.allSettled([reading, mutation.mutate()]);

  expect(results[0].status).toBe("rejected");
  expect(results[1]).toMatchObject({ status: "rejected", reason: expired });
  expect(aborted).toHaveBeenCalledTimes(1);
  expect(client.getQueryCache().getAll()).toHaveLength(0);
  expect(client.getMutationCache().getAll()).toHaveLength(0);
  expect(redirect).toHaveBeenCalledTimes(1);
});

test("ошибки чтения и записи обрабатываются один раз на экземпляр клиента", async () => {
  const redirect = jest.fn();
  const fail = async () => {
    throw expired;
  };

  for (const client of [createQueryClient(redirect), createQueryClient(redirect)]) {
    const mutation = new MutationObserver(client, { mutationFn: fail });
    await Promise.allSettled([
      client.fetchQuery({ queryKey: ["private"], queryFn: fail }),
      mutation.mutate(),
    ]);
  }

  expect(redirect).toHaveBeenCalledTimes(2);
});

test.each([
  new ApiError("Неверный пароль", 401, "INVALID_CREDENTIALS"),
  new ApiError("Неизвестный отказ", 401),
  new ApiError("Нет доступа", 403, "UNAUTHORIZED"),
  new ApiError("Не найдено", 404),
  new ApiError("Слишком много запросов", 429),
  new Error("Ошибка приложения"),
])("не повторяет запрос и сохраняет сессию при ошибке «%s»", async (error) => {
  const redirect = jest.fn();
  const client = createQueryClient(redirect);
  client.setQueryData(["profile"], "Игрок");
  const queryFn = jest.fn<() => Promise<void>>().mockRejectedValue(error);

  const result = client.fetchQuery({ queryKey: ["test"], queryFn, retryDelay: 0 });
  await expect(result).rejects.toBe(error);

  expect(queryFn).toHaveBeenCalledTimes(1);
  expect(client.getQueryData(["profile"])).toBe("Игрок");
  expect(redirect).not.toHaveBeenCalled();
});

test.each([undefined, 500, 502, 503, 504])(
  "повторяет чтение только один раз при временном сбое (статус %s)",
  async (status) => {
    const redirect = jest.fn();
    const client = createQueryClient(redirect);
    const error = new ApiError("Временный сбой", status);
    const queryFn = jest.fn<() => Promise<void>>().mockRejectedValue(error);

    const result = client.fetchQuery({ queryKey: ["test"], queryFn, retryDelay: 0 });

    await expect(result).rejects.toBe(error);
    expect(queryFn).toHaveBeenCalledTimes(2);
    expect(redirect).not.toHaveBeenCalled();
  },
);

test.each([
  new ApiError("Неверный пароль", 401, "INVALID_CREDENTIALS"),
  new ApiError("Ошибка сервера", 500),
])("не повторяет мутацию и не перенаправляет при ошибке «%s»", async (error) => {
  const redirect = jest.fn();
  const client = createQueryClient(redirect);
  const mutationFn = jest.fn<() => Promise<void>>().mockRejectedValue(error);
  const mutation = new MutationObserver(client, { mutationFn, retryDelay: 0 });

  await expect(mutation.mutate()).rejects.toBe(error);
  expect(mutationFn).toHaveBeenCalledTimes(1);
  expect(redirect).not.toHaveBeenCalled();
});
