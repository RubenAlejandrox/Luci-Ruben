"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db, letters } from "@/db";
import { requireAuth } from "@/lib/auth";
import { QUIEN_COOKIE, QUIEN_DIAS, esQuien, type Quien } from "@/lib/quien";
import { quienDelDispositivo } from "@/lib/quien-cookie";

export type EstadoCarta = { error?: string };

function tocarCartas() {
  revalidatePath("/cartas");
  revalidatePath("/");
}

export async function elegirQuien(quien: Quien) {
  await requireAuth();
  if (!esQuien(quien)) return;
  (await cookies()).set(QUIEN_COOKIE, quien, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: QUIEN_DIAS * 24 * 60 * 60,
    secure: process.env.NODE_ENV === "production",
  });
  tocarCartas();
}

function datosCarta(fd: FormData): { ok: true; title: string; body: string } | { ok: false; error: string } {
  const title = String(fd.get("titulo") ?? "").trim();
  const body = String(fd.get("cuerpo") ?? "").trim();
  if (!title) return { ok: false, error: "Escribe el «Cuando…»." };
  if (title.length > 100) return { ok: false, error: "El «Cuando…» puede tener hasta 100 caracteres." };
  if (body.length > 10_000) return { ok: false, error: "La carta puede tener hasta 10 000 caracteres." };
  return { ok: true, title, body };
}

async function miCartaAbierta(id: number) {
  const quien = await quienDelDispositivo();
  if (!quien) return { error: "Primero elige quién eres en este dispositivo." } as const;
  if (!Number.isInteger(id) || id <= 0) return { error: "No encontré esa carta." } as const;
  const [carta] = await db()
    .select({ openedAt: letters.openedAt })
    .from(letters)
    .where(and(eq(letters.id, id), eq(letters.kind, "abreme"), eq(letters.author, quien)))
    .limit(1);
  if (!carta) return { error: "No encontré esa carta." } as const;
  if (carta.openedAt) return { error: "Ya la leyeron, así que se queda como está." } as const;
  return { quien } as const;
}

export async function crearCarta(fd: FormData): Promise<EstadoCarta> {
  await requireAuth();
  const quien = await quienDelDispositivo();
  if (!quien) return { error: "Primero elige quién eres en este dispositivo." };
  const datos = datosCarta(fd);
  if (!datos.ok) return { error: datos.error };
  await db().insert(letters).values({ kind: "abreme", title: datos.title, body: datos.body, author: quien });
  tocarCartas();
  return {};
}

export async function guardarMiCarta(fd: FormData): Promise<EstadoCarta> {
  await requireAuth();
  const id = Number(fd.get("id"));
  const mia = await miCartaAbierta(id);
  if ("error" in mia) return mia;
  const datos = datosCarta(fd);
  if (!datos.ok) return { error: datos.error };
  const actualizadas = await db()
    .update(letters)
    .set({ title: datos.title, body: datos.body })
    .where(and(eq(letters.id, id), eq(letters.kind, "abreme"), eq(letters.author, mia.quien), isNull(letters.openedAt)))
    .returning({ id: letters.id });
  if (!actualizadas.length) return { error: "Ya la leyeron, así que se queda como está." };
  tocarCartas();
  return {};
}

export async function borrarMiCarta(id: number): Promise<EstadoCarta> {
  await requireAuth();
  const mia = await miCartaAbierta(id);
  if ("error" in mia) return mia;
  const borradas = await db()
    .delete(letters)
    .where(and(eq(letters.id, id), eq(letters.kind, "abreme"), eq(letters.author, mia.quien), isNull(letters.openedAt)))
    .returning({ id: letters.id });
  if (!borradas.length) return { error: "Ya la leyeron, así que se queda como está." };
  tocarCartas();
  return {};
}
