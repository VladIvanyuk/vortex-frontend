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

  // The client reads its base URL once, at module initialization.
  jest.replaceProperty(process, "env", env);
  jest.resetModules();
  return jest.requireActual<typeof import("../client")>("../client").apiClient;
}

test("alias and relative imports share the same Axios instance", () => {
  expect(aliasClient).toBe(relativeClient);
});

test("apiClient keeps the API prefix with a trailing slash in the base URL", () => {
  const client = loadClient("https://api.example.test/api/v1/");

  expect(client.getUri({ url: "/auth/register" })).toBe(
    "https://api.example.test/api/v1/auth/register",
  );
});

test("apiClient blocks a request before transport when the API URL is missing", async () => {
  const client = loadClient();
  const adapter = jest.fn<AxiosAdapter>();

  const request = client.post("/auth/register", {}, { adapter });
  await expect(request).rejects.toThrow("NEXT_PUBLIC_API_URL");
  expect(adapter).not.toHaveBeenCalled();
});

test("apiClient preserves cancellation without sending a request", async () => {
  const client = loadClient("https://api.example.test/api/v1");
  const adapter = jest.fn<AxiosAdapter>();
  const signal = AbortSignal.abort();

  const request = client.get("/health", { adapter, signal });
  await expect(request.catch(axios.isCancel)).resolves.toBe(true);
  expect(adapter).not.toHaveBeenCalled();
});
