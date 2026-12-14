"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, reasons } from "@/db";
import { requireAuth } from "@/lib/auth";
import { quienDelDispositivo } from "@/lib/quien-cookie";

/** Una razón por renglón, sin el prefijo y con tope de 300 caracteres. */
function lineasDeRazones(fd: FormData) {
  return String(fd.get("razones") ?? "")
    .split("\n")
    .map((l) => l.trim().replace(/^me gusta de ti que\s*/i, "").slice(0, 300))
    .filter(Boolean);
}

/** Anota que esta razón se mostró. La elección ocurre en el cliente. */
export async function marcarRazonMostrada(id: number) {
  await requireAuth();
  if (!Number.isInteger(id) || id <= 0) return;
  await db().update(reasons).set({ lastShownAt: new Date() }).where(eq(reasons.id, id));
}

export async function agregarAlFrasco(fd: FormData): Promise<{ error?: string }> {
  await requireAuth();
  const quien = await quienDelDispositivo();
  if (!quien) return { error: "Primero elige quién eres en este dispositivo." };
  const nuevas = lineasDeRazones(fd);
  if (!nuevas.length) return { error: "Escribe al menos una razón." };
  await db().insert(reasons).values(nuevas.map((content) => ({ content, author: quien })));
  revalidatePath("/");
  revalidatePath("/ajustes");
  return {};
}
