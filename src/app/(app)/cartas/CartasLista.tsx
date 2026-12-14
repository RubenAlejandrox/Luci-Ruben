"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import type { Letter } from "@/db/schema";
import { placeholderCarta, type Quien } from "@/lib/quien";
import { abrirCarta } from "../carta/actions";
import { borrarMiCarta, crearCarta, guardarMiCarta } from "./actions";
import SobreAbreme from "./SobreAbreme";

type Vista = "para-mi" | "mias";
type Accion =
  | { tipo: "abrir"; id: number }
  | { tipo: "crear"; carta: Letter }
  | { tipo: "editar"; id: number; title: string; body: string }
  | { tipo: "borrar"; id: number };

function reducir(estado: Letter[], a: Accion): Letter[] {
  if (a.tipo === "abrir") return estado.map((c) => (c.id === a.id && !c.openedAt ? { ...c, openedAt: new Date() } : c));
  if (a.tipo === "editar") return estado.map((c) => (c.id === a.id ? { ...c, title: a.title, body: a.body } : c));
  if (a.tipo === "borrar") return estado.filter((c) => c.id !== a.id);
  return [...estado, a.carta];
}

export default function CartasLista({ quien, cartas }: { quien: Quien; cartas: Letter[] }) {
  const [tab, setTab] = useState<Vista>("para-mi");
  const [escribiendo, setEscribiendo] = useState(false);
  const [error, setError] = useState<{ donde: number | "nueva" | "lista"; texto: string } | null>(null);
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const [lista, aplicar] = useOptimistic(cartas, reducir);

  const paraMi = lista.filter((c) => c.author !== quien && !c.openedAt && c.body.trim()).length;
  const mias = lista.filter((c) => c.author === quien && !c.openedAt).length;
  const visibles = lista.filter((c) => (tab === "mias" ? c.author === quien : c.author !== quien));

  function onAbrir(id: number) {
    const carta = lista.find((c) => c.id === id);
    if (!carta || carta.author === quien || carta.openedAt || !carta.body.trim()) return;
    start(async () => {
      aplicar({ tipo: "abrir", id });
      await abrirCarta(id);
    });
  }

  function onGuardar(fd: FormData) {
    const id = Number(fd.get("id"));
    const title = String(fd.get("titulo") ?? "").trim();
    const body = String(fd.get("cuerpo") ?? "").trim();
    if (!title) {
      setError({ donde: id, texto: "Escribe el «Cuando…»." });
      return;
    }
    setError(null);
    start(async () => {
      aplicar({ tipo: "editar", id, title, body });
      const r = await guardarMiCarta(fd);
      if (r.error) setError({ donde: id, texto: r.error });
    });
  }

  function onBorrar(id: number) {
    setError(null);
    start(async () => {
      aplicar({ tipo: "borrar", id });
      const r = await borrarMiCarta(id);
      if (r.error) setError({ donde: "lista", texto: r.error });
    });
  }

  function crear(fd: FormData) {
    const title = String(fd.get("titulo") ?? "").trim();
    const body = String(fd.get("cuerpo") ?? "").trim();
    if (!title) {
      setError({ donde: "nueva", texto: "Escribe el «Cuando…»." });
      return;
    }
    setError(null);
    start(async () => {
      aplicar({
        tipo: "crear",
        carta: { id: -Date.now(), kind: "abreme", title, body, author: quien, openedAt: null },
      });
      const r = await crearCarta(fd);
      if (r.error) setError({ donde: "nueva", texto: r.error });
      else {
        form.current?.reset();
        setEscribiendo(false);
      }
    });
  }

  return (
    <div>
      <div role="tablist" aria-label="Tus cartas" className="mb-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button type="button" role="tab" aria-selected={tab === "para-mi"}
          onClick={() => setTab("para-mi")}
          className={`pildora w-full sm:w-auto ${tab === "para-mi" ? "pildora-activa" : "pildora-inactiva"}`}>
          Para mí · {paraMi} sin abrir
        </button>
        <button type="button" role="tab" aria-selected={tab === "mias"}
          onClick={() => setTab("mias")}
          className={`pildora w-full sm:w-auto ${tab === "mias" ? "pildora-activa" : "pildora-inactiva"}`}>
          Las que escribí · {mias} sin abrir
        </button>
      </div>

      {error?.donde === "lista" && <p role="alert" className="mb-3 text-sm font-bold text-vino">{error.texto}</p>}

      {tab === "mias" && (
        escribiendo ? (
          <form ref={form} action={crear} className="caja mb-4 space-y-3 p-4 sm:p-5">
            <div>
              <label className="etiqueta" htmlFor="cuando-nueva">Cuando…</label>
              <input id="cuando-nueva" name="titulo" required maxLength={100} className="campo font-bold" placeholder="Cuando me extrañes" />
            </div>
            <textarea name="cuerpo" rows={12} maxLength={10000} placeholder={placeholderCarta(quien)} aria-label="Texto de la carta"
              className="campo min-h-72 resize-y font-display text-lg leading-relaxed" />
            {error?.donde === "nueva" && <p role="alert" className="text-sm font-bold text-vino">{error.texto}</p>}
            <div className="flex flex-wrap gap-2">
              <button className="btn" disabled={pending}>{pending ? "Guardando…" : "Guardar carta"}</button>
              <button type="button" className="btn-claro" onClick={() => { setEscribiendo(false); setError(null); }}>Cancelar</button>
            </div>
          </form>
        ) : (
          <button type="button" className="btn mb-4" onClick={() => setEscribiendo(true)}>
            <Plus className="size-4" aria-hidden /> Escribir una carta
          </button>
        )
      )}

      {visibles.length === 0 ? (
        <p className="vacio">{tab === "mias" ? "Todavía no escribes ninguna." : "Aún no hay cartas para ti."}</p>
      ) : (
        <ul className="space-y-3">
          {visibles.map((c) => (
            <li key={c.id}>
              <SobreAbreme
                carta={c}
                quien={quien}
                pendiente={pending}
                error={error?.donde === c.id ? error.texto : null}
                onAbrir={onAbrir}
                onGuardar={onGuardar}
                onBorrar={onBorrar}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
