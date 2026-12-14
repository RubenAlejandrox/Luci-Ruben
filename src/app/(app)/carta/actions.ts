"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, letters } from "@/db";
import { requireAuth } from "@/lib/auth";

export async function abrirCarta(id: number) {
  await requireAuth();
  await db().update(letters).set({ openedAt: new Date() }).where(and(eq(letters.id, id), isNull(letters.openedAt)));
  revalidatePath("/");
  revalidatePath("/carta");
  revalidatePath("/cartas");
}
