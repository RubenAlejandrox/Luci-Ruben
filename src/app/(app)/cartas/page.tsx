import { asc, eq } from "drizzle-orm";
import { MailOpen } from "lucide-react";
import { db, letters } from "@/db";
import { fechaCorta } from "@/lib/fecha";
import SobreAbreme from "./SobreAbreme";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ábreme cuando… · Luci & Rubén" };

export default async function CartasPage() {
  const cartas = await db().select().from(letters).where(eq(letters.kind, "abreme")).orderBy(asc(letters.id));
  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-1"><MailOpen className="size-5" aria-hidden /> Ábreme cuando…</h2>
      <p className="mb-5 border-b-2 border-borde-suave pb-3.5 text-sm text-tinta-suave">Cartas para los momentos en que estamos lejos.</p>
      {cartas.length === 0 ? (
        <p className="vacio">Aún no hay cartas.</p>
      ) : (
        <ul className="space-y-3">
          {cartas.map((c) => (
            <li key={c.id}><SobreAbreme carta={c} abiertaEl={c.openedAt ? fechaCorta(c.openedAt) : null} /></li>
          ))}
        </ul>
      )}
    </section>
  );
}
