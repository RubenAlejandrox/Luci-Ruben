import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, isValidToken } from "./session";

/** Defensa extra en cada server action, además de proxy.ts. */
export async function requireAuth() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!(await isValidToken(token))) redirect("/entrar");
}
