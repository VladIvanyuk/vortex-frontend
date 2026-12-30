import "server-only";

import { cookies } from "next/headers";
import { z } from "zod";

import { serverGet } from "@/lib/api/server";

const currentUserSchema = z.object({
  id: z.int().positive(),
  email: z.string().trim().min(1),
  nickname: z.string().trim().min(1),
});

type CurrentUserResult =
  | { status: "guest" }
  | { status: "authenticated"; user: z.infer<typeof currentUserSchema> }
  | { status: "error" };

export async function getCurrentUser(): Promise<CurrentUserResult> {
  const cookieStore = await cookies();
  const token = cookieStore.get("vortex_session")?.value;

  if (!token) {
    return { status: "guest" };
  }

  try {
    const response = await serverGet("/auth/me", token);

    if (response.status === 401) {
      return { status: "guest" };
    }

    if (response.status !== 200) {
      return { status: "error" };
    }

    const user = currentUserSchema.parse(await response.json());
    return { status: "authenticated", user };
  } catch {
    return { status: "error" };
  }
}
