"use server";

import { and, eq, isNull, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, letters } from "@/db";
import { requireAuth } from "@/lib/auth";
import { quienDelDispositivo } from "@/lib/quien-cookie";

export async function abrirCarta(id: number) {
  await requireAuth();
  if (!Number.isInteger(id) || id <= 0) return;

  const [carta] = await db()
    .select({
      kind: letters.kind,
      author: letters.author,
      body: letters.body,
      openedAt: letters.openedAt,
    })
    .from(letters)
    .where(eq(letters.id, id))
    .limit(1);
  if (!carta || carta.openedAt) return;

  if (carta.kind === "principal") {
    await db().update(letters).set({ openedAt: new Date() }).where(and(eq(letters.id, id), isNull(letters.openedAt)));
    revalidatePath("/");
    revalidatePath("/carta");
    revalidatePath("/cartas");
    return;
  }

  if (carta.kind !== "abreme" || !carta.body.trim()) return;
  const quien = await quienDelDispositivo();
  if (!quien || carta.author === quien) return;

  await db()
    .update(letters)
    .set({ openedAt: new Date() })
    .where(and(eq(letters.id, id), eq(letters.kind, "abreme"), ne(letters.author, quien), isNull(letters.openedAt)));
  revalidatePath("/cartas");
  revalidatePath("/");
}
