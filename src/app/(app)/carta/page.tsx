import { eq } from "drizzle-orm";
import { db, letters } from "@/db";
import { CARTA_PRINCIPAL } from "@/content/carta.mjs";
import Sobre from "./Sobre";

export const dynamic = "force-dynamic";
export const metadata = { title: "Carta · Luci & Rubén" };

export default async function CartaPage() {
  const [carta] = await db().select().from(letters).where(eq(letters.kind, "principal")).limit(1);
  return <Sobre id={carta?.id ?? null} texto={carta?.body || CARTA_PRINCIPAL} abierta={!!carta?.openedAt} />;
}
