"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import { Camera, Compass, ExternalLink, Plus, Star, Trash2, User, Video } from "lucide-react";
import type { Category, Plan } from "@/db/schema";
import { agregarPlan, borrarPlan, marcarPlan } from "./actions";

const SECCIONES: Record<Category, { pestaña: string; titulo: string; Icon: typeof User }> = {
  ruben: { pestaña: "Rubén", titulo: "Propuestas de Rubén", Icon: User },
  luci: { pestaña: "Luci", titulo: "Propuestas de Luci", Icon: Star },
  pendientes: { pestaña: "Pendientes", titulo: "Pendientes por hacer juntos", Icon: Compass },
  videos: { pestaña: "Videos", titulo: "Videos por grabar", Icon: Video },
  fotos: { pestaña: "Fotos", titulo: "Fotos por tomar", Icon: Camera },
};
const ORDEN = Object.keys(SECCIONES) as Category[];

function etiquetaEnlace(url: string) {
  const u = url.toLowerCase();
  if (u.includes("tiktok.com")) return "Ver TikTok";
  if (u.includes("instagram.com")) return "Ver Instagram";
  if (u.includes("pinterest.")) return "Ver Pinterest";
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "Ver YouTube";
  return "Ver referencia";
}

type Accion = { tipo: "marcar"; id: number; done: boolean } | { tipo: "borrar"; id: number } | { tipo: "agregar"; plan: Plan };

export default function Planes({ iniciales }: { iniciales: Plan[] }) {
  const [tab, setTab] = useState<Category>("ruben");
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  const [lista, aplicar] = useOptimistic(iniciales, (estado: Plan[], a: Accion) => {
    if (a.tipo === "marcar") return estado.map((p) => (p.id === a.id ? { ...p, done: a.done } : p));
    if (a.tipo === "borrar") return estado.filter((p) => p.id !== a.id);
    return [...estado, a.plan];
  });

  const conEnlace = tab === "videos" || tab === "fotos";
  const items = lista.filter((p) => p.category === tab);
  const hechos = lista.filter((p) => p.done).length;
  const { titulo, Icon } = SECCIONES[tab];

  function enviar(fd: FormData) {
    setError(null);
    const temporal: Plan = {
      id: -Date.now(), category: tab, content: String(fd.get("texto")).trim(),
      link: String(fd.get("enlace") ?? "").trim() || null, done: false, createdAt: new Date(),
    };
    start(async () => {
      aplicar({ tipo: "agregar", plan: temporal });
      const r = await agregarPlan(fd);
      if (r.error) setError(r.error);
      else form.current?.reset();
    });
  }

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <span className="border-[1.5px] border-vino-borde bg-crema-tinte px-2.5 py-1 text-[13px] font-bold text-vino">
          {hechos} / {lista.length} cumplidos
        </span>
      </div>

      <div role="tablist" aria-label="Listas" className="mb-4 grid grid-cols-2 gap-2 border-2 border-vino-borde bg-marfil p-2 sm:flex sm:flex-wrap">
        {ORDEN.map((c) => {
          const S = SECCIONES[c];
          return (
            <button
              key={c}
              role="tab"
              aria-selected={tab === c}
              onClick={() => { setTab(c); setError(null); }}
              className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border-2 border-vino-borde px-2 py-2 text-sm font-bold sm:w-auto sm:px-3.5 ${
                tab === c ? "bg-vino text-marfil" : "bg-crema text-tinta hover:bg-vino-suave"
              }`}
            >
              <S.Icon className="size-4" aria-hidden /> {S.pestaña}
            </button>
          );
        })}
      </div>

      <section className="tarjeta">
        <h2 className="titulo-seccion mb-5 border-b-2 border-borde-suave pb-3.5"><Icon className="size-5" aria-hidden /> {titulo}</h2>

        <form ref={form} action={enviar} className="mb-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <input type="hidden" name="categoria" value={tab} />
          <input
            name="texto" required maxLength={200} className="campo sm:flex-[1_1_240px]"
            placeholder={tab === "videos" ? "Describe la idea del video…" : tab === "fotos" ? "Describe la pose o idea de foto…" : "Escribe una idea o plan…"}
          />
          {conEnlace && (
            <input name="enlace" type="url" required className="campo bg-vino-suave sm:flex-[1_1_220px]"
              placeholder="Enlace de referencia (TikTok, Instagram…)" />
          )}
          <button className="btn"><Plus className="size-4" aria-hidden /> Agregar</button>
        </form>
        {error && <p role="alert" className="mb-4 text-sm font-bold text-vino">{error}</p>}

        {items.length === 0 ? (
          <p className="vacio">Aún no hay nada aquí. Agrega la primera idea.</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {items.map((p) => (
              <li key={p.id} className={`flex items-start gap-2 border-2 px-3 py-2 ${
                p.done ? "border-tinta-suave bg-hecho" : "border-vino-borde bg-marfil"}`}>
                <div className="min-w-0 flex-1">
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px] font-bold">
                    <input
                      type="checkbox" checked={p.done} disabled={p.id < 0}
                      className="size-6 shrink-0 cursor-pointer accent-vino"
                      onChange={() => start(async () => { aplicar({ tipo: "marcar", id: p.id, done: !p.done }); await marcarPlan(p.id, !p.done); })}
                    />
                    <span className={`min-w-0 break-words ${p.done ? "text-tinta-suave line-through" : ""}`}>{p.content}</span>
                  </label>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noopener noreferrer"
                      className="mb-1 ml-9 inline-flex min-h-11 items-center gap-1.5 border-2 border-vino-borde bg-vino-suave px-2.5 text-xs font-bold text-vino hover:bg-vino hover:text-marfil">
                      <ExternalLink className="size-3.5" aria-hidden /> {etiquetaEnlace(p.link)}
                    </a>
                  )}
                </div>
                <button
                  type="button" title="Eliminar" aria-label={`Eliminar ${p.content}`} disabled={p.id < 0}
                  className="grid size-11 shrink-0 cursor-pointer place-items-center border-2 border-vino-borde text-tinta-suave hover:bg-vino-suave hover:text-vino"
                  onClick={() => { if (confirm("¿Eliminar este plan?")) start(async () => { aplicar({ tipo: "borrar", id: p.id }); await borrarPlan(p.id); }); }}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-tinta-suave">En Videos y Fotos el enlace de referencia es obligatorio.</p>
      </section>
    </div>
  );
}
