"use server";

import { and, eq, gt, sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, loginAttempts } from "@/db";
import { SESSION_COOKIE, SESSION_DAYS, expectedToken, hashIp, safeEqual } from "@/lib/session";

const MAX_FALLOS = 5;
const VENTANA_MIN = 15;

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("clave") ?? "").trim();
  const real = process.env.APP_PASSWORD;
  const [h, token] = await Promise.all([headers(), expectedToken()]);
  if (!real || !token) return { error: "Falta configurar APP_PASSWORD y SESSION_SECRET." };

  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const ipHash = await hashIp(ip);
  const desde = new Date(Date.now() - VENTANA_MIN * 60_000);

  const [{ fallos }] = await db()
    .select({ fallos: sql<number>`count(*)::int` })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.ipHash, ipHash), gt(loginAttempts.attemptedAt, desde)));

  if (fallos >= MAX_FALLOS) {
    return { error: `Demasiados intentos. Espera ${VENTANA_MIN} minutos e inténtalo de nuevo.` };
  }

  if (!safeEqual(password, real)) {
    await db().insert(loginAttempts).values({ ipHash });
    const quedan = MAX_FALLOS - fallos - 1;
    return { error: quedan > 0 ? `Esa no es la clave. Te quedan ${quedan} intentos.` : "Esa no es la clave." };
  }

  const [, jar] = await Promise.all([
    db().delete(loginAttempts).where(eq(loginAttempts.ipHash, ipHash)),
    cookies(),
  ]);
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  redirect("/");
}
