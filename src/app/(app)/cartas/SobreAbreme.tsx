"use client";

import { useRef, useTransition } from "react";
import { Heart, X } from "lucide-react";
import TextoCarta from "@/components/TextoCarta";
import type { Letter } from "@/db/schema";
import { abrirCarta } from "../carta/actions";

export default function SobreAbreme({ carta, abiertaEl }: { carta: Letter; abiertaEl: string | null }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [, start] = useTransition();
  const lista = carta.body.trim().length > 0;

  function abrir() {
    dialogo.current?.showModal();
    if (lista && !carta.openedAt) start(() => abrirCarta(carta.id));
  }

  return (
    <>
      <button type="button" onClick={abrir}
        className={`flex w-full cursor-pointer items-center gap-4 rounded-3xl border p-4 text-left transition ${
          carta.openedAt ? "border-borde-suave bg-papel hover:bg-vino-suave" : "border-transparent bg-vino text-marfil hover:bg-vino-hover"}`}>
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${carta.openedAt ? "bg-vino-suave text-vino" : "bg-marfil text-vino"}`}>
          <Heart className="size-6 fill-current" aria-hidden />
        </span>
        <span>
          <span className="block font-display text-lg italic">Ábreme… {carta.title.charAt(0).toLowerCase() + carta.title.slice(1)}</span>
          <span className={`text-xs ${carta.openedAt ? "text-tinta-suave" : "opacity-90"}`}>
            {abiertaEl ? `Abierta el ${abiertaEl}` : "Sin abrir"}
          </span>
        </span>
      </button>

      <dialog ref={dialogo} className="panel">
        <div className="flex h-full max-h-[100dvh] flex-col md:max-h-[92dvh]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-borde-suave bg-marfil px-5 py-3">
          <p className="min-w-0 font-bold text-vino">{carta.title}</p>
          <button type="button" aria-label="Cerrar" className="btn shrink-0 px-3" onClick={() => dialogo.current?.close()}><X className="size-4" aria-hidden /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-7">
          {lista ? <TextoCarta texto={carta.body} /> : <p className="text-center font-carta text-lg font-bold text-tinta-suave">Rubén todavía está escribiendo esta carta.</p>}
        </div>
        </div>
      </dialog>
    </>
  );
}
