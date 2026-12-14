import { desc, sql } from "drizzle-orm";
import { ExternalLink, Music } from "lucide-react";
import DiscosDedicados from "@/components/DiscosDedicados";
import { db, songs } from "@/db";
import { reproductor } from "@/lib/embed";
import { fechaLarga } from "@/lib/fecha";
import BorrarCancion from "./BorrarCancion";
import NuevaCancion from "./NuevaCancion";

export const dynamic = "force-dynamic";
export const metadata = { title: "Canciones · Luci & Rubén" };

export default async function CancionesPage() {
  const lista = await db().select().from(songs).orderBy(sql`${songs.dedicatedOn} desc nulls last`, desc(songs.id));

  return (
    <section className="tarjeta min-w-0">
      <h2 className="titulo-seccion mb-2"><Music className="size-5 shrink-0" aria-hidden /> Nuestras canciones</h2>
      <p className="mb-5 border-b-2 border-borde-suave pb-3.5 text-sm text-tinta-suave">
        Las que nos dedicamos: toca el disco para escucharlas aquí, o ábrelas en Spotify.
      </p>
      <div className="mb-6"><DiscosDedicados /></div>
      <div className="mb-5"><NuevaCancion /></div>

      {lista.length === 0 ? (
        <p className="vacio">Las de arriba ya están. Si aparece otra que se quieran dedicar, agréguenla aquí.</p>
      ) : (
        <ul className="space-y-4">
          {lista.map((c) => {
            const r = reproductor(c.url);
            return (
              <li key={c.id} className="border-2 border-vino-borde bg-marfil">
                <div className="flex items-start justify-between gap-3 border-b-[1.5px] border-borde-suave p-3.5">
                  <div className="min-w-0">
                    <span className="mb-1 inline-block border-[1.5px] border-vino-borde bg-vino px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-marfil">
                      {c.dedicatedBy === "ruben" ? "Rubén → Luci" : "Luci → Rubén"}
                    </span>
                    <h3 className="font-bold">{c.title}</h3>
                    {c.dedicatedOn && <p className="text-xs text-tinta-suave">{fechaLarga(c.dedicatedOn)}</p>}
                  </div>
                  <BorrarCancion id={c.id} />
                </div>
                {c.note && <p className="px-3.5 pt-3 font-carta leading-snug">{c.note}</p>}
                <div className="min-w-0 overflow-hidden p-3 sm:p-3.5">
                  {r?.tipo === "youtube" ? (
                    <iframe src={r.src} title={c.title} loading="lazy" className="aspect-video w-full max-w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                  ) : r?.tipo === "spotify" ? (
                    <iframe src={r.src} title={c.title} loading="lazy" height={r.alto} className="w-full max-w-full border-0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
                  ) : (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="btn-claro"><ExternalLink className="size-4" aria-hidden /> Escuchar</a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
