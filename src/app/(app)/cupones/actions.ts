"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { coupons, db } from "@/db";
import { requireAuth } from "@/lib/auth";

export async function canjearCupon(id: number) {
  await requireAuth();
  await db().update(coupons).set({ redeemedAt: new Date() }).where(and(eq(coupons.id, id), isNull(coupons.redeemedAt)));
  revalidatePath("/cupones");
  revalidatePath("/");
}
