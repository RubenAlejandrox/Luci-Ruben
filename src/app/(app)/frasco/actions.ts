"use server";

import { eq } from "drizzle-orm";
import { db, reasons } from "@/db";
import { requireAuth } from "@/lib/auth";

/** Anota que esta razón se mostró. La elección ocurre en el cliente. */
export async function marcarRazonMostrada(id: number) {
  await requireAuth();
  await db().update(reasons).set({ lastShownAt: new Date() }).where(eq(reasons.id, id));
}
