import { LoginForm } from "@/features/auth/components/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Вход | VORTEX",
};

export default function LoginPage() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-zinc-950 px-4 py-8 text-white">
      <video
        autoPlay
        muted
        loop
        playsInline
        aria-hidden="true"
        className="absolute inset-0 -z-20 size-full object-cover"
      >
        <source src="/videos/auth/login-bg.mp4" type="video/mp4" />
      </video>

      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/50" />

      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-black/30 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">VORTEX</h1>

          <p className="mt-4 text-sm text-white/70">Войдите в свой аккаунт</p>
        </header>
        <LoginForm />
      </section>
    </main>
  );
}
