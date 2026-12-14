import Image from "next/image";
import Link from "next/link";
import { and, eq, isNull, sql } from "drizzle-orm";
import { CalendarHeart, Gift, Heart, Hourglass, ListChecks, Mail, MailOpen, Music } from "lucide-react";
import { coupons, db, letters, plans, reasons, settings } from "@/db";
import CuentaRegresiva from "@/components/CuentaRegresiva";
import DiscosDedicados from "@/components/DiscosDedicados";
import Frasco from "@/components/Frasco";
import ElegirQuien from "./cartas/ElegirQuien";
import { diasDesde, fechaHora, fechaLarga } from "@/lib/fecha";
import { otroQuien } from "@/lib/quien";
import { quienDelDispositivo } from "@/lib/quien-cookie";

export const dynamic = "force-dynamic";

export default async function InicioPage() {
  const quien = await quienDelDispositivo();
  const [[ajustes], [carta], [conteo], [cupones], razones, [cartitas]] = await Promise.all([
    db().select().from(settings).where(eq(settings.id, 1)),
    db().select({ openedAt: letters.openedAt }).from(letters).where(eq(letters.kind, "principal")),
    db().select({ total: sql<number>`count(*)::int`, hechos: sql<number>`count(*) filter (where ${plans.done})::int` }).from(plans),
    db().select({ n: sql<number>`count(*)::int` }).from(coupons).where(isNull(coupons.redeemedAt)),
    db().select({ id: reasons.id, content: reasons.content, author: reasons.author }).from(reasons),
    quien
      ? db().select({ n: sql<number>`count(*)::int` }).from(letters).where(and(
          eq(letters.kind, "abreme"),
          eq(letters.author, otroQuien(quien)),
          isNull(letters.openedAt),
          sql`length(btrim(${letters.body})) > 0`,
        ))
      : Promise.resolve([{ n: 0 }]),
  ]);

  const dias = ajustes?.togetherSince ? diasDesde(ajustes.togetherSince) : null;

  return (
    <div className="inicio-entrada space-y-4">
      <section className="tarjeta text-center">
        <Image
          src="/img/luci-ruben-foto.png"
          alt="Luci y Rubén"
          width={920}
          height={612}
          priority
          sizes="(max-width: 640px) 92vw, 512px"
          className="hero-polaroid mx-auto h-auto w-full max-w-lg rounded-3xl"
        />
        <p className="mt-4 px-1 font-display text-lg italic text-vino sm:text-xl">
          Juntos desde: 26 de noviembre del 2026
        </p>
      </section>

      <section className="tarjeta">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-borde-suave pb-3">
          <h2 className="titulo-seccion"><Music className="size-5 shrink-0" aria-hidden /> Nuestras canciones</h2>
          <Link href="/canciones" className="text-sm font-bold text-vino hover:underline">Ver todas</Link>
        </div>
        <DiscosDedicados />
      </section>

      {carta && !carta.openedAt && (
        <Link href="/carta" className="tarjeta flex items-center gap-3 border-0 bg-vino text-marfil hover:bg-vino-hover sm:gap-4">
          <Mail className="size-8 shrink-0" aria-hidden />
          <span>
            <span className="block text-lg font-bold">Tienes una carta sin abrir</span>
            <span className="text-sm opacity-90">Rubén te escribió algo. Tócala para leerla.</span>
          </span>
        </Link>
      )}

      {(cartitas?.n ?? 0) > 0 && (
        <Link href="/cartas" className="tarjeta flex items-center gap-3 px-4 py-3.5 text-sm font-bold text-vino">
          <MailOpen className="size-5 shrink-0" aria-hidden />
          <span>Tienes {cartitas!.n === 1 ? "1 cartita" : `${cartitas!.n} cartitas`} sin abrir</span>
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
              <p className="font-display text-5xl font-semibold text-vino tabular-nums">{dias.toLocaleString("es-MX")} <span className="text-lg font-bold">días</span></p>
              <p className="text-sm text-tinta-suave">desde el {fechaLarga(ajustes!.togetherSince!)}</p>
            </>
          ) : (
            <p className="text-sm text-tinta-suave">Pon la fecha en que empezaron en Ajustes.</p>
          )}
        </section>

        <section className="tarjeta grid grid-cols-2 gap-3">
          <Link href="/planes" className="caja p-4 transition hover:border-vino/25 hover:bg-vino-suave">
            <ListChecks className="mb-1 size-5 text-vino" aria-hidden />
            <span className="block font-display text-3xl font-semibold text-vino tabular-nums">{conteo?.hechos ?? 0}/{conteo?.total ?? 0}</span>
            <span className="text-xs font-bold text-tinta-suave">planes cumplidos</span>
          </Link>
          <Link href="/cupones" className="caja p-4 transition hover:border-vino/25 hover:bg-vino-suave">
            <Gift className="mb-1 size-5 text-vino" aria-hidden />
            <span className="block font-display text-3xl font-semibold text-vino tabular-nums">{cupones?.n ?? 0}</span>
            <span className="text-xs font-bold text-tinta-suave">cupones por usar</span>
          </Link>
        </section>
      </div>

      {quien ? <Frasco razones={razones} quien={quien} /> : (
        <section className="tarjeta">
          <h2 className="titulo-seccion mb-1"><Heart className="size-4" aria-hidden /> Frasco de razones</h2>
          <p className="mb-5 text-sm text-tinta-suave">Dime quién eres en este dispositivo para ver tu frasco.</p>
          <ElegirQuien actual={null} grande />
        </section>
      )}
    </div>
  );
}
