import { Suspense } from "react";

import { AccountStatus } from "@/features/auth/components/account-status";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10 text-center">
      <h1 className="text-5xl font-extrabold tracking-wide sm:text-7xl">VORTEX</h1>
      <div className="grid min-h-24 w-full max-w-md place-items-center">
        <Suspense
          fallback={
            <p role="status" className="text-muted-foreground">
              Проверяем сессию…
            </p>
          }
        >
          <AccountStatus />
        </Suspense>
      </div>
    </main>
  );
}
