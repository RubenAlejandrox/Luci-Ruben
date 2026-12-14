import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, expectedToken, safeEqual } from "./session";

/** Defensa extra en cada server action, además de proxy.ts. */
export async function requireAuth() {
  const [token, expected] = await Promise.all([
    cookies().then((c) => c.get(SESSION_COOKIE)?.value),
    expectedToken(),
  ]);
  if (!token || !expected || !safeEqual(token, expected)) redirect("/entrar");
}
