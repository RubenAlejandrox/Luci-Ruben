"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { CATEGORIES, db, plans, type Category } from "@/db";
import { requireAuth } from "@/lib/auth";
import { texto, urlValida } from "@/lib/form";

const CON_ENLACE = new Set<Category>(["videos", "fotos"]);

export async function agregarPlan(fd: FormData): Promise<{ error?: string }> {
  await requireAuth();
  const category = texto(fd, "categoria") as Category;
  const content = texto(fd, "texto", 200);
  const enlace = texto(fd, "enlace", 500);
  if (!CATEGORIES.includes(category) || !content) return { error: "Escribe la idea." };

  const link = enlace ? urlValida(enlace) : null;
  if (enlace && !link) return { error: "El enlace no es válido." };
  if (CON_ENLACE.has(category) && !link) return { error: "En Videos y Fotos el enlace de referencia es obligatorio." };

  await db().insert(plans).values({ category, content, link });
  revalidatePath("/planes");
  return {};
}

export async function marcarPlan(id: number, done: boolean) {
  await requireAuth();
  await db().update(plans).set({ done }).where(eq(plans.id, id));
  revalidatePath("/planes");
}

export async function borrarPlan(id: number) {
  await requireAuth();
  await db().delete(plans).where(eq(plans.id, id));
  revalidatePath("/planes");
}
