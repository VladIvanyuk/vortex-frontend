import type { Metadata } from "next";

import { VerifyEmail } from "@/features/auth/components/verify-email";

export const metadata: Metadata = {
  title: "Подтверждение почты | VORTEX",
};

export default function VerifyEmailPage() {
  return <VerifyEmail />;
}
