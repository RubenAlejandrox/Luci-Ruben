import Link from "next/link";
import { and, asc, desc, eq } from "drizzle-orm";
import { CalendarHeart, Gift, Heart, LogOut, MailOpen, Plus, RotateCcw, Settings, User, X } from "lucide-react";
import { coupons, db, letters, reasons, settings } from "@/db";
import BotonEnviar from "@/components/BotonEnviar";
import ElegirQuien from "../cartas/ElegirQuien";
import { aInputLocal } from "@/lib/fecha";
import { nombreQuien, otroQuien } from "@/lib/quien";
import { quienDelDispositivo } from "@/lib/quien-cookie";
import * as a from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ajustes · Luci & Rubén" };

function Bloque({ titulo, Icon, children }: { titulo: string; Icon: typeof Heart; children: React.ReactNode }) {
  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-4 border-b border-borde-suave pb-3"><Icon className="size-5" aria-hidden /> {titulo}</h2>
      {children}
    </section>
  );
}

const btnX = "cursor-pointer p-1.5 text-tinta-suave hover:text-vino";

export default async function AjustesPage() {
  const quien = await quienDelDispositivo();
  const [[aj], cartas, razones, cupones] = await Promise.all([
    db().select().from(settings).where(eq(settings.id, 1)),
    db().select().from(letters).where(and(eq(letters.kind, "abreme"), eq(letters.author, "ruben"))).orderBy(asc(letters.id)),
    quien
      ? db().select().from(reasons).where(eq(reasons.author, quien)).orderBy(desc(reasons.id))
      : Promise.resolve([]),
    db().select().from(coupons).orderBy(asc(coupons.id)),
  ]);

  return (
    <div className="space-y-4">
      <div className="tarjeta flex items-start gap-3 bg-crema-tinte">
        <Settings className="mt-0.5 size-5 shrink-0 text-vino" aria-hidden />
        <p className="text-sm">Aquí se edita el contenido de la página. Lo ideal es llenarlo antes de compartir el enlace.</p>
      </div>

      <Bloque titulo="En este dispositivo soy" Icon={User}>
        <ElegirQuien actual={quien} />
      </Bloque>

      <Bloque titulo="Fechas" Icon={CalendarHeart}>
        <form action={a.guardarFechas} className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="etiqueta" htmlFor="desde">Juntos desde</label>
            <input id="desde" name="desde" type="date" defaultValue={aj?.togetherSince ?? ""} className="campo" />
          </div>
          <div>
            <label className="etiqueta" htmlFor="visita">Próximo reencuentro (hora de México)</label>
            <input id="visita" name="visita" type="datetime-local" defaultValue={aj?.nextVisit ? aInputLocal(aj.nextVisit) : ""} className="campo" />
          </div>
          <BotonEnviar className="sm:col-span-2">Guardar fechas</BotonEnviar>
        </form>
      </Bloque>

      <Bloque titulo="Cartas «ábreme cuando…»" Icon={MailOpen}>
        <p className="mb-4 text-sm text-tinta-suave">
          Estas son las cartas de Rubén. Luci escribe las suyas en <Link href="/cartas" className="font-bold text-vino underline">Ábreme cuando…</Link>.
        </p>
        <div className="space-y-4">
          {cartas.map((c) => (
            <div key={c.id} className="caja p-3 sm:p-4">
              <form action={a.guardarCarta} className="space-y-2">
                <input type="hidden" name="id" value={c.id} />
                <input name="titulo" defaultValue={c.title} required maxLength={100} className="campo font-bold" aria-label="Título de la carta" />
                <textarea name="cuerpo" defaultValue={c.body} rows={7} maxLength={10000} className="campo resize-y font-carta text-base"
                  placeholder={"Luci:\nEscribe aquí la carta…\nCon cariño,\nRubén"} aria-label="Texto de la carta" />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-tinta-suave">{c.openedAt ? "Ya la abrió" : "Sin abrir"}</span>
                  <BotonEnviar>Guardar carta</BotonEnviar>
                </div>
              </form>
              <form action={a.borrarCarta} className="mt-2 text-right">
                <input type="hidden" name="id" value={c.id} />
                <button className="text-xs text-tinta-suave underline hover:text-vino">Eliminar esta carta</button>
              </form>
            </div>
          ))}
          <form action={a.nuevaCarta} className="flex gap-2">
            <input name="titulo" required maxLength={100} className="campo" placeholder="Cuando… (p. ej. Cuando estés nerviosa)" />
            <BotonEnviar pendiente="…"><Plus className="size-4" aria-hidden /> Agregar</BotonEnviar>
          </form>
        </div>
      </Bloque>

      <Bloque titulo={quien ? `Mi frasco para ${nombreQuien(otroQuien(quien))} (${razones.length})` : "Frasco de razones"} Icon={Heart}>
        {!quien ? <p className="text-sm text-tinta-suave">Elige quién eres en este dispositivo para ver tu frasco.</p> : (
        <>
        <form action={a.agregarRazones} className="mb-4 space-y-2">
          <label className="etiqueta" htmlFor="razones">Una por renglón, completando «Me gusta de ti que…»</label>
          <textarea id="razones" name="razones" rows={4} className="campo resize-y" placeholder={"siempre me escuchas\nte ríes con los ojos"} />
          <BotonEnviar>Agregar al frasco</BotonEnviar>
        </form>
        {razones.length === 0 ? <p className="vacio">El frasco está vacío.</p> : (
          <ul className="caja max-h-80 divide-y divide-borde-suave overflow-y-auto">
            {razones.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                <span><span className="text-tinta-suave">…que </span>{r.content}</span>
                <form action={a.borrarRazon}><input type="hidden" name="id" value={r.id} />
                  <button aria-label="Quitar razón" className={btnX}><X className="size-4" aria-hidden /></button></form>
              </li>
            ))}
          </ul>
        )}
        </>
        )}
      </Bloque>

      <Bloque titulo="Cupones" Icon={Gift}>
        <ul className="mb-3 space-y-2">
          {cupones.map((c) => (
            <li key={c.id} className="caja flex items-center justify-between gap-2 px-4 py-1.5 text-sm">
              <span className={c.redeemedAt ? "text-tinta-suave line-through" : ""}>{c.title}</span>
              <span className="flex">
                {c.redeemedAt && (
                  <form action={a.reactivarCupon}><input type="hidden" name="id" value={c.id} />
                    <button aria-label="Volver a activar" title="Volver a activar" className={btnX}><RotateCcw className="size-4" aria-hidden /></button></form>
                )}
                <form action={a.borrarCupon}><input type="hidden" name="id" value={c.id} />
                  <button aria-label="Eliminar cupón" className={btnX}><X className="size-4" aria-hidden /></button></form>
              </span>
            </li>
          ))}
        </ul>
        <form action={a.agregarCupon} className="flex gap-2">
          <input name="titulo" required maxLength={80} className="campo" placeholder="Vale por…" />
          <BotonEnviar pendiente="…"><Plus className="size-4" aria-hidden /> Agregar</BotonEnviar>
        </form>
      </Bloque>

      <form action={a.cerrarSesion}>
        <BotonEnviar claro pendiente="Saliendo…" className="w-full"><LogOut className="size-4" aria-hidden /> Cerrar sesión en este dispositivo</BotonEnviar>
      </form>
    </div>
  );
}
