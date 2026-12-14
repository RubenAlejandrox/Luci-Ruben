"use client";

import { useRef, useState, useTransition } from "react";
import { Trash2, X } from "lucide-react";
import type { Photo } from "@/db/schema";
import { borrarFoto } from "./actions";

export default function Galeria({ fotos, fechas }: { fotos: Photo[]; fechas: Record<number, string> }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [actual, setActual] = useState<Photo | null>(null);
  const [pending, start] = useTransition();

  function abrir(f: Photo) {
    setActual(f);
    dialogo.current?.showModal();
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {fotos.map((f) => (
          <li key={f.id}>
            <button type="button" onClick={() => abrir(f)} className="block w-full cursor-pointer rounded-2xl border border-borde-suave bg-marfil p-2 pb-2.5 text-left transition hover:-translate-y-0.5 hover:border-vino/25">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={f.caption ?? "Foto de Luci y Rubén"} loading="lazy" className="aspect-square w-full object-cover" />
              {f.caption && <span className="mt-1.5 line-clamp-2 block font-carta text-sm leading-snug">{f.caption}</span>}
              {fechas[f.id] && <span className="block text-[11px] text-tinta-suave">{fechas[f.id]}</span>}
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialogo} onClose={() => setActual(null)} className="panel">
        {actual && (
          <div className="flex h-full max-h-[100dvh] flex-col md:max-h-[92dvh]">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-borde-suave p-3">
              <div className="min-w-0">
                {actual.caption && <p className="font-carta font-bold">{actual.caption}</p>}
                {fechas[actual.id] && <p className="text-xs font-bold text-tinta-suave">{fechas[actual.id]}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" aria-label="Eliminar foto" disabled={pending} className="btn-claro px-3"
                  onClick={() => { if (confirm("¿Eliminar esta foto para siempre?")) start(async () => { await borrarFoto(actual.id); dialogo.current?.close(); }); }}>
                  <Trash2 className="size-4" aria-hidden />
                </button>
                <button type="button" aria-label="Cerrar" className="btn px-3" onClick={() => dialogo.current?.close()}>
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-crema">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={actual.url} alt={actual.caption ?? "Foto"} className="mx-auto h-auto max-h-full w-full object-contain" />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
