"use server";

import { eq, sql } from "drizzle-orm";
import { db, reasons } from "@/db";
import { requireAuth } from "@/lib/auth";

/** Saca una razón: primero las que nunca han salido, luego la más antigua. No repite hasta agotar. */
export async function sacarRazon(): Promise<string | null> {
  await requireAuth();
  const [r] = await db()
    .select({ id: reasons.id, content: reasons.content })
    .from(reasons)
    .orderBy(sql`${reasons.lastShownAt} asc nulls first`, sql`random()`)
    .limit(1);
  if (!r) return null;
  await db().update(reasons).set({ lastShownAt: new Date() }).where(eq(reasons.id, r.id));
  return r.content;
}
