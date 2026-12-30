import { toast } from "sonner";

export function redirectToLogin() {
  window.location.replace("/login?session=expired");
}

export function showSessionExpiryNotice() {
  const url = new URL(window.location.href);
  if (url.pathname !== "/login" || url.searchParams.get("session") !== "expired") return;

  url.searchParams.delete("session");
  window.history.replaceState(null, "", url);
  toast.warning("Сессия истекла. Войдите снова.");
}
