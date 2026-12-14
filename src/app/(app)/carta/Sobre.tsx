"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import TextoCarta from "@/components/TextoCarta";
import { abrirCarta } from "./actions";

export default function Sobre({ id, texto, abierta }: { id: number | null; texto: string; abierta: boolean }) {
  const [abierto, setAbierto] = useState(abierta);
  const [abriendo, setAbriendo] = useState(false);
  const [, startTransition] = useTransition();

  function abrir() {
    if (abriendo) return;
    setAbriendo(true);
    if (id && !abierta) startTransition(() => abrirCarta(id));
    setTimeout(() => setAbierto(true), 650);
  }

  if (abierto) {
    return (
      <article className="tarjeta carta-aparece px-5 py-8 sm:px-10 sm:py-12">
        <TextoCarta texto={texto} />
      </article>
    );
  }

  return (
    <div className="flex flex-col items-center py-6">
      <button
        type="button"
        onClick={abrir}
        aria-label="Abrir la carta"
        className={`group relative aspect-[3/2] ${abriendo ? "sobre-abierto" : ""} w-full max-w-md cursor-pointer overflow-hidden rounded-3xl bg-vino [perspective:800px]`}
      >
        {/* cuerpo del sobre */}
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-vino-borde [clip-path:polygon(0_100%,50%_0,100%_100%)]" aria-hidden />
        {/* solapa */}
        <span className="sobre-solapa absolute inset-x-0 top-0 h-full bg-vino-hover" aria-hidden />
        {/* sello */}
        <span className="absolute left-1/2 top-[52%] flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-marfil ring-4 ring-rosa/40 text-vino transition-transform group-hover:scale-110">
          <Heart className="size-8 fill-current" aria-hidden />
        </span>
      </button>
      <p className="mt-5 text-center font-carta text-lg font-bold text-vino">Para Luci</p>
      <p className="text-sm font-bold text-tinta-suave">Toca el sobre para abrirlo</p>
    </div>
  );
}
