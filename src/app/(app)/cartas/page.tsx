import { asc, eq } from "drizzle-orm";
import { MailOpen } from "lucide-react";
import { db, letters } from "@/db";
import { nombreQuien } from "@/lib/quien";
import { quienDelDispositivo } from "@/lib/quien-cookie";
import CartasLista from "./CartasLista";
import ElegirQuien from "./ElegirQuien";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ábreme cuando… · Luci & Rubén" };

export default async function CartasPage() {
  const quien = await quienDelDispositivo();
  const cartas = quien
    ? await db().select().from(letters).where(eq(letters.kind, "abreme")).orderBy(asc(letters.id))
    : [];

  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-1"><MailOpen className="size-5" aria-hidden /> Ábreme cuando…</h2>
      <p className={`text-sm text-tinta-suave ${quien ? "mb-4" : "mb-5 border-b border-borde-suave pb-3.5"}`}>
        {quien ? "Cartas para los momentos en que estamos lejos." : "Dime quién eres en este dispositivo para ver tus cartas."}
      </p>
      {quien ? (
        <>
          <div className="mb-5 flex flex-col gap-3 border-b border-borde-suave pb-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm">En este dispositivo eres <span className="font-bold text-vino">{nombreQuien(quien)}</span></p>
            <ElegirQuien actual={quien} />
          </div>
          <CartasLista quien={quien} cartas={cartas} />
        </>
      ) : (
        <ElegirQuien actual={null} grande />
      )}
    </section>
  );
}
