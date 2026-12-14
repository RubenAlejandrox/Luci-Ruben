"use client";

import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { fechaCorta } from "@/lib/fecha";
import { canjearCupon } from "./actions";

export type CuponVista = { id: number; title: string; canjeado: string | null };

export default function ListaCupones({ cupones }: { cupones: CuponVista[] }) {
  const [, start] = useTransition();
  const [lista, aplicar] = useOptimistic(cupones, (estado: CuponVista[], id: number) =>
    estado.map((c) => (c.id === id ? { ...c, canjeado: fechaCorta(new Date()) } : c)),
  );

  function canjear(c: CuponVista) {
    if (!confirm(`¿Canjear «${c.title}»? Solo se puede usar una vez.`)) return;
    start(async () => {
      aplicar(c.id);
      await canjearCupon(c.id);
    });
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {lista.map((c) => (
        <li key={c.id} className={`relative rounded-3xl border-[1.5px] border-dashed p-5 ${c.canjeado ? "border-borde-suave bg-hecho/70" : "border-rosa bg-papel"}`}>
          <p className="text-[11px] font-bold uppercase tracking-widest text-tinta-suave">Vale por</p>
          <p className={`mb-4 font-display text-2xl italic ${c.canjeado ? "text-tinta-suave line-through" : "text-vino"}`}>{c.title}</p>
          {c.canjeado ? (
            <p className="inline-flex -rotate-3 items-center gap-1.5 rounded-full border-2 border-vino/60 px-3 py-1 text-sm font-bold uppercase text-vino">
              <Heart className="size-3.5 fill-current" aria-hidden /> Canjeado · {c.canjeado}
            </p>
          ) : (
            <button type="button" className="btn w-full" onClick={() => canjear(c)}>Canjear</button>
          )}
        </li>
      ))}
    </ul>
  );
}
