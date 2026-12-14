import Link from "next/link";
import { eq, isNull, sql } from "drizzle-orm";
import { CalendarHeart, Gift, Hourglass, ListChecks, Mail } from "lucide-react";
import { coupons, db, letters, plans, settings } from "@/db";
import CuentaRegresiva from "@/components/CuentaRegresiva";
import Frasco from "@/components/Frasco";
import { diasDesde, fechaHora, fechaLarga } from "@/lib/fecha";

export const dynamic = "force-dynamic";

export default async function InicioPage() {
  const [[ajustes], [carta], [conteo], [cupones]] = await Promise.all([
    db().select().from(settings).where(eq(settings.id, 1)),
    db().select({ openedAt: letters.openedAt }).from(letters).where(eq(letters.kind, "principal")),
    db().select({ total: sql<number>`count(*)::int`, hechos: sql<number>`count(*) filter (where ${plans.done})::int` }).from(plans),
    db().select({ n: sql<number>`count(*)::int` }).from(coupons).where(isNull(coupons.redeemedAt)),
  ]);

  const dias = ajustes?.togetherSince ? diasDesde(ajustes.togetherSince) : null;

  return (
    <div className="space-y-4">
      {carta && !carta.openedAt && (
        <Link href="/carta" className="tarjeta flex items-center gap-4 bg-vino text-marfil hover:bg-vino-hover">
          <Mail className="size-8 shrink-0" aria-hidden />
          <span>
            <span className="block text-lg font-bold">Tienes una carta sin abrir</span>
            <span className="text-sm opacity-90">Rubén te escribió algo. Tócala para leerla.</span>
          </span>
        </Link>
      )}

      <section className="tarjeta">
        <h2 className="titulo-seccion mb-4"><Hourglass className="size-5" aria-hidden /> Próximo reencuentro</h2>
        {ajustes?.nextVisit ? (
          <>
            <CuentaRegresiva hasta={ajustes.nextVisit.toISOString()} />
            <p className="mt-3 text-sm text-tinta-suave first-letter:uppercase">{fechaHora(ajustes.nextVisit)}</p>
          </>
        ) : (
          <p className="vacio">Aún no hay fecha. Ponla en <Link href="/ajustes" className="font-bold text-vino underline">Ajustes</Link>.</p>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="tarjeta">
          <h2 className="titulo-seccion mb-2"><CalendarHeart className="size-5" aria-hidden /> Juntos</h2>
          {dias !== null && dias >= 0 ? (
            <>
              <p className="text-4xl font-extrabold text-vino tabular-nums">{dias.toLocaleString("es-MX")} <span className="text-lg font-bold">días</span></p>
              <p className="text-sm text-tinta-suave">desde el {fechaLarga(ajustes!.togetherSince!)}</p>
            </>
          ) : (
            <p className="text-sm text-tinta-suave">Pon la fecha en que empezaron en Ajustes.</p>
          )}
        </section>

        <section className="tarjeta grid grid-cols-2 gap-3">
          <Link href="/planes" className="border-2 border-vino-borde bg-crema-tinte p-3 hover:bg-vino-suave">
            <ListChecks className="mb-1 size-5 text-vino" aria-hidden />
            <span className="block text-2xl font-extrabold text-vino tabular-nums">{conteo?.hechos ?? 0}/{conteo?.total ?? 0}</span>
            <span className="text-xs font-bold text-tinta-suave">planes cumplidos</span>
          </Link>
          <Link href="/cupones" className="border-2 border-vino-borde bg-crema-tinte p-3 hover:bg-vino-suave">
            <Gift className="mb-1 size-5 text-vino" aria-hidden />
            <span className="block text-2xl font-extrabold text-vino tabular-nums">{cupones?.n ?? 0}</span>
            <span className="text-xs font-bold text-tinta-suave">cupones por usar</span>
          </Link>
        </section>
      </div>

      <Frasco />
    </div>
  );
}
