import { asc } from "drizzle-orm";
import { Gift } from "lucide-react";
import { coupons, db } from "@/db";
import { fechaCorta } from "@/lib/fecha";
import ListaCupones from "./Canjear";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cupones · Luci & Rubén" };

export default async function CuponesPage() {
  const lista = await db().select().from(coupons).orderBy(asc(coupons.id));
  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-1"><Gift className="size-5" aria-hidden /> Cupones</h2>
      <p className="mb-5 border-b border-borde-suave pb-3.5 text-sm text-tinta-suave">Válidos en cualquier reencuentro. Cada uno se usa una vez.</p>
      {lista.length === 0 ? (
        <p className="vacio">No hay cupones todavía.</p>
      ) : (
        <ListaCupones cupones={lista.map((c) => ({ id: c.id, title: c.title, canjeado: c.redeemedAt ? fechaCorta(c.redeemedAt) : null }))} />
      )}
    </section>
  );
}
