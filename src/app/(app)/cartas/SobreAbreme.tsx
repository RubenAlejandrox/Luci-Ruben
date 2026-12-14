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
        className={`flex w-full cursor-pointer items-center gap-4 border-2 border-vino-borde p-4 text-left ${
          carta.openedAt ? "bg-marfil hover:bg-vino-suave" : "bg-vino text-marfil hover:bg-vino-hover"}`}>
        <span className={`flex size-12 shrink-0 items-center justify-center border-2 border-vino-borde ${carta.openedAt ? "bg-vino-suave text-vino" : "bg-marfil text-vino"}`}>
          <Heart className="size-6 fill-current" aria-hidden />
        </span>
        <span>
          <span className="block font-carta text-lg">Ábreme… {carta.title.charAt(0).toLowerCase() + carta.title.slice(1)}</span>
          <span className={`text-xs ${carta.openedAt ? "text-tinta-suave" : "opacity-90"}`}>
            {abiertaEl ? `Abierta el ${abiertaEl}` : "Sin abrir"}
          </span>
        </span>
      </button>

      <dialog ref={dialogo} className="m-auto max-h-[90dvh] w-[min(92vw,640px)] overflow-y-auto border-2 border-vino-borde bg-marfil p-0 backdrop:bg-tinta/80">
        <div className="sticky top-0 flex items-center justify-between border-b-2 border-vino-borde bg-marfil px-5 py-3">
          <p className="font-bold text-vino">{carta.title}</p>
          <button type="button" aria-label="Cerrar" className="btn px-2.5 py-1.5" onClick={() => dialogo.current?.close()}><X className="size-4" aria-hidden /></button>
        </div>
        <div className="px-6 py-7">
          {lista ? <TextoCarta texto={carta.body} /> : <p className="text-center font-carta text-lg text-tinta-suave">Rubén todavía está escribiendo esta carta.</p>}
        </div>
      </dialog>
    </>
  );
}
