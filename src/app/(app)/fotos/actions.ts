"use server";

import { del, put } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, photos } from "@/db";
import { requireAuth } from "@/lib/auth";
import { fechaValida, texto } from "@/lib/form";

const MAX_BYTES = 4 * 1024 * 1024;

export async function subirFoto(fd: FormData): Promise<{ error?: string }> {
  await requireAuth();
  const archivo = fd.get("foto");
  if (!(archivo instanceof File) || archivo.size === 0) return { error: "Elige una foto." };
  if (!archivo.type.startsWith("image/")) return { error: "El archivo no es una imagen." };
  if (archivo.size > MAX_BYTES) return { error: "La foto pesa demasiado." };
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { error: "Falta conectar Vercel Blob (BLOB_READ_WRITE_TOKEN)." };

  const ext = archivo.type === "image/png" ? "png" : archivo.type === "image/webp" ? "webp" : "jpg";
  const blob = await put(`fotos/foto.${ext}`, archivo, { access: "public", addRandomSuffix: true, contentType: archivo.type });

  await db().insert(photos).values({
    url: blob.url,
    caption: texto(fd, "frase", 200) || null,
    takenOn: fechaValida(texto(fd, "fecha", 10)),
  });
  revalidatePath("/fotos");
  return {};
}

export async function borrarFoto(id: number) {
  await requireAuth();
  const [foto] = await db().delete(photos).where(eq(photos.id, id)).returning({ url: photos.url });
  if (foto) await del(foto.url).catch(() => {});
  revalidatePath("/fotos");
}
