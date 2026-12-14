"use client";

import { useRef } from "react";
import { Heart, X } from "lucide-react";
import TextoCarta from "@/components/TextoCarta";
import type { Letter } from "@/db/schema";
import { fechaCorta, fechaDiaMes } from "@/lib/fecha";
import { nombreQuien, placeholderCarta, type Quien } from "@/lib/quien";

export default function SobreAbreme({
  carta,
  quien,
  pendiente,
  error,
  onAbrir,
  onGuardar,
  onBorrar,
}: {
  carta: Letter;
  quien: Quien;
  pendiente: boolean;
  error: string | null;
  onAbrir: (id: number) => void;
  onGuardar: (fd: FormData) => void;
  onBorrar: (id: number) => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const mia = carta.author === quien;
  const conTexto = carta.body.trim().length > 0;
  const abierta = Boolean(carta.openedAt);
  const sellada = !mia && conTexto && !abierta;
  const editable = mia && !abierta && carta.id > 0;
  const autor = nombreQuien(carta.author);
  const titulo = `Ábreme… ${carta.title.charAt(0).toLowerCase()}${carta.title.slice(1)}`;

  let estado = "Sin abrir";
  if (mia) estado = abierta && carta.openedAt ? `Ya la leyó el ${fechaDiaMes(carta.openedAt)}` : "Todavía no la abre";
  else if (!conTexto) estado = "La está escribiendo";
  else if (abierta && carta.openedAt) estado = `Abierta el ${fechaCorta(carta.openedAt)}`;

  function abrir() {
    dialogo.current?.showModal();
    if (sellada) onAbrir(carta.id);
  }

  function borrar() {
    dialogo.current?.close();
    onBorrar(carta.id);
  }

  return (
    <>
      <button type="button" onClick={abrir}
        className={`flex w-full cursor-pointer items-center gap-4 rounded-3xl border p-4 text-left transition ${
          sellada ? "border-transparent bg-vino text-marfil hover:bg-vino-hover" : "border-borde-suave bg-papel hover:bg-vino-suave"}`}>
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${sellada ? "bg-marfil text-vino" : "bg-vino-suave text-vino"}`}>
          <Heart className="size-6 fill-current" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className={`chip normal-case tracking-normal ${sellada ? "bg-marfil/90" : ""}`}>De {autor}</span>
          <span className="mt-1 block font-display text-lg italic leading-snug">{titulo}</span>
          <span className={`text-xs ${sellada ? "opacity-90" : "text-tinta-suave"}`}>{estado}</span>
        </span>
      </button>

      <dialog ref={dialogo} className="panel">
        <div className="flex h-full max-h-[100dvh] flex-col md:max-h-[92dvh]">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-borde-suave bg-marfil px-5 py-3">
            <p className="min-w-0 font-bold text-vino">{carta.title}</p>
            <button type="button" aria-label="Cerrar" className="btn shrink-0 px-3" onClick={() => dialogo.current?.close()}><X className="size-4" aria-hidden /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-7">
            {editable ? (
              <form action={onGuardar} className="space-y-3">
                <input type="hidden" name="id" value={carta.id} />
                <div>
                  <label className="etiqueta" htmlFor={`cuando-${carta.id}`}>Cuando…</label>
                  <input id={`cuando-${carta.id}`} name="titulo" required maxLength={100} defaultValue={carta.title} className="campo font-bold" />
                </div>
                <textarea name="cuerpo" rows={12} maxLength={10000} defaultValue={carta.body}
                  placeholder={placeholderCarta(quien)} aria-label="Texto de la carta"
                  className="campo min-h-72 resize-y font-display text-lg leading-relaxed" />
                {error && <p role="alert" className="text-sm font-bold text-vino">{error}</p>}
                <div className="flex items-center justify-between gap-2">
                  <button type="button" onClick={borrar} className="text-xs text-tinta-suave underline hover:text-vino">Eliminar esta carta</button>
                  <button className="btn" disabled={pendiente}>{pendiente ? "Guardando…" : "Guardar carta"}</button>
                </div>
              </form>
            ) : conTexto ? (
              <TextoCarta texto={carta.body} />
            ) : (
              <p className="text-center font-carta text-lg font-bold text-tinta-suave">{autor} todavía está escribiendo esta carta.</p>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
