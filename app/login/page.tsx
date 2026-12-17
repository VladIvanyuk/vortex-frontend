import { Crosshair, Headset, Trophy } from "lucide-react";
import type { Metadata } from "next";

import { LoginForm } from "@/features/auth/components/login-form";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Вход | VORTEX",
};

export default function LoginPage() {
  return (
    <main className="relative isolate grid min-h-dvh place-items-center overflow-hidden bg-background px-4 py-8 text-foreground">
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

      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-background/50" />

      <section className="w-full max-w-md rounded-2xl border border-border bg-card/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <header className="text-center">
          <h1 className="text-4xl font-extrabold tracking-wide">
            VORT<span className="text-primary">EX</span>
          </h1>

          <p className="mt-2 text-base text-muted-foreground">От пистолетки до кубка</p>

          <div
            aria-hidden="true"
            className={`${styles.icons} mt-4 flex items-center justify-center gap-4`}
          >
            <Headset className="size-5 text-info" />
            <Crosshair className="size-5 text-link" />
            <Trophy className="size-5 text-warning" />
          </div>
        </header>
        <LoginForm />
      </section>
    </main>
  );
}
