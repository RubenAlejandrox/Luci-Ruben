"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, songs } from "@/db";
import { requireAuth } from "@/lib/auth";
import { reproductor } from "@/lib/embed";
import { fechaValida, texto, urlValida } from "@/lib/form";

export type EstadoCancion = { error?: string; ok?: number };

export async function agregarCancion(_: EstadoCancion, fd: FormData): Promise<EstadoCancion> {
  await requireAuth();
  const title = texto(fd, "titulo", 150);
  const url = urlValida(texto(fd, "enlace", 500));
  const quien = texto(fd, "quien");
  if (!title) return { error: "Escribe el nombre de la canción." };
  if (!url || !reproductor(url)) return { error: "Pega un enlace de YouTube o Spotify." };
  if (quien !== "ruben" && quien !== "luci") return { error: "Elige quién la dedica." };

  await db().insert(songs).values({
    title, url, dedicatedBy: quien,
    note: texto(fd, "porque", 600) || null,
    dedicatedOn: fechaValida(texto(fd, "fecha", 10)),
  });
  revalidatePath("/canciones");
  return { ok: Date.now() };
}

export async function borrarCancion(id: number) {
  await requireAuth();
  await db().delete(songs).where(eq(songs.id, id));
  revalidatePath("/canciones");
}
