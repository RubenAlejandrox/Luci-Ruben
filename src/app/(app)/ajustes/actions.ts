"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { coupons, db, letters, reasons, settings } from "@/db";
import { requireAuth } from "@/lib/auth";
import { deInputLocal } from "@/lib/fecha";
import { fechaValida, texto } from "@/lib/form";
import { SESSION_COOKIE } from "@/lib/session";

const listo = () => revalidatePath("/", "layout");

export async function guardarFechas(fd: FormData) {
  await requireAuth();
  const visita = texto(fd, "visita", 16);
  const valores = {
    togetherSince: fechaValida(texto(fd, "desde", 10)),
    nextVisit: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(visita) ? deInputLocal(visita) : null,
  };
  await db().insert(settings).values({ id: 1, ...valores }).onConflictDoUpdate({ target: settings.id, set: valores });
  listo();
}

export async function guardarCarta(fd: FormData) {
  await requireAuth();
  const id = Number(fd.get("id"));
  const title = texto(fd, "titulo", 100);
  if (!id || !title) return;
  await db().update(letters).set({ title, body: texto(fd, "cuerpo", 10_000) })
    .where(and(eq(letters.id, id), eq(letters.kind, "abreme")));
  listo();
}

export async function nuevaCarta(fd: FormData) {
  await requireAuth();
  const title = texto(fd, "titulo", 100);
  if (title) await db().insert(letters).values({ kind: "abreme", title });
  listo();
}

export async function borrarCarta(fd: FormData) {
  await requireAuth();
  await db().delete(letters).where(and(eq(letters.id, Number(fd.get("id"))), eq(letters.kind, "abreme")));
  listo();
}

export async function agregarRazones(fd: FormData) {
  await requireAuth();
  const nuevas = String(fd.get("razones") ?? "")
    .split("\n")
    .map((l) => l.trim().replace(/^me gusta de ti que\s*/i, "").slice(0, 300))
    .filter(Boolean);
  if (nuevas.length) await db().insert(reasons).values(nuevas.map((content) => ({ content })));
  listo();
}

export async function borrarRazon(fd: FormData) {
  await requireAuth();
  await db().delete(reasons).where(eq(reasons.id, Number(fd.get("id"))));
  listo();
}

export async function agregarCupon(fd: FormData) {
  await requireAuth();
  const title = texto(fd, "titulo", 80);
  if (title) await db().insert(coupons).values({ title });
  listo();
}

export async function borrarCupon(fd: FormData) {
  await requireAuth();
  await db().delete(coupons).where(eq(coupons.id, Number(fd.get("id"))));
  listo();
}

export async function reactivarCupon(fd: FormData) {
  await requireAuth();
  await db().update(coupons).set({ redeemedAt: null }).where(eq(coupons.id, Number(fd.get("id"))));
  listo();
}

export async function cerrarSesion() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/entrar");
}
