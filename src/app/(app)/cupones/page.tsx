import { asc } from "drizzle-orm";
import { Gift, Heart } from "lucide-react";
import { coupons, db } from "@/db";
import { fechaCorta } from "@/lib/fecha";
import Canjear from "./Canjear";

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
        <ul className="grid gap-3 sm:grid-cols-2">
          {lista.map((c) => (
            <li key={c.id} className={`relative rounded-3xl border-[1.5px] border-dashed p-5 ${c.redeemedAt ? "border-borde-suave bg-hecho/70" : "border-rosa bg-papel"}`}>
              <p className="text-[11px] font-bold uppercase tracking-widest text-tinta-suave">Vale por</p>
              <p className={`mb-4 font-display text-2xl italic ${c.redeemedAt ? "text-tinta-suave line-through" : "text-vino"}`}>{c.title}</p>
              {c.redeemedAt ? (
                <p className="inline-flex -rotate-3 items-center gap-1.5 rounded-full border-2 border-vino/60 px-3 py-1 text-sm font-bold uppercase text-vino">
                  <Heart className="size-3.5 fill-current" aria-hidden /> Canjeado · {fechaCorta(c.redeemedAt)}
                </p>
              ) : (
                <Canjear id={c.id} titulo={c.title} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
