import "server-only";

const REQUEST_TIMEOUT_MS = 5_000;

export async function serverGet(path: `/${string}`, sessionToken?: string) {
  const baseURL = process.env.API_INTERNAL_URL?.trim();
  if (!baseURL) {
    throw new Error("Не задана переменная API_INTERNAL_URL");
  }

  const url = new URL(baseURL);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Для API_INTERNAL_URL требуется HTTP или HTTPS");
  }

  url.pathname = url.pathname.replace(/\/+$/, "") + path;

  return fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: sessionToken ? { Cookie: `vortex_session=${encodeURIComponent(sessionToken)}` } : {},
  });
}
