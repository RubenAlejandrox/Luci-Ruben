"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Heart } from "lucide-react";
import TextoCarta from "@/components/TextoCarta";
import { abrirCarta } from "./actions";

type Fase = "cerrado" | "latido" | "solapa" | "saliendo" | "abierto" | "guardando" | "volviendo";

function sinMovimiento() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Sobre({ id, texto, abierta }: { id: number | null; texto: string; abierta: boolean }) {
  const [fase, setFase] = useState<Fase>("cerrado");
  const [solapa, setSolapa] = useState(false);
  const [yaAbierta, setYaAbierta] = useState(abierta);
  const [, startTransition] = useTransition();
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
  }, []);

  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }

  function registrarPrimeraVez() {
    if (yaAbierta || !id) return;
    setYaAbierta(true);
    startTransition(() => abrirCarta(id));
  }

  function abrir() {
    if (fase !== "cerrado") return;
    registrarPrimeraVez();
    if (sinMovimiento()) {
      setSolapa(false);
      setFase("abierto");
      return;
    }
    setFase("latido");
    later(() => {
      setSolapa(true);
      setFase("solapa");
    }, 560);
    later(() => setFase("saliendo"), 560 + 620);
    later(() => {
      setSolapa(false);
      setFase("abierto");
    }, 560 + 620 + 760);
  }

  function guardar() {
    if (fase !== "abierto") return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (sinMovimiento()) {
      setSolapa(false);
      setFase("cerrado");
      return;
    }
    setFase("guardando");
    later(() => {
      setSolapa(true);
      setFase("volviendo");
    }, 420);
    later(() => setSolapa(false), 420 + 80);
    later(() => setFase("cerrado"), 420 + 80 + 650);
  }

  const verSobre = fase !== "abierto" && fase !== "guardando";
  const verCarta = fase === "saliendo" || fase === "abierto" || fase === "guardando";
  const ocupado = fase !== "cerrado" && fase !== "abierto";

  return (
    <div className="relative">
      {verSobre && (
        <div className={`flex flex-col items-center py-6 ${fase === "saliendo" ? "pointer-events-none absolute inset-x-0 top-0 z-10 sobre-se-va" : ""} ${fase === "volviendo" ? "sobre-entra" : ""}`}>
          <button
            type="button"
            onClick={abrir}
            disabled={fase !== "cerrado"}
            aria-label="Abrir la carta"
            aria-busy={ocupado}
            className={`group relative aspect-[3/2] ${solapa ? "sobre-abierto" : ""} w-full max-w-md cursor-pointer overflow-hidden rounded-3xl bg-vino [perspective:800px] disabled:cursor-default`}
          >
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-vino-borde [clip-path:polygon(0_100%,50%_0,100%_100%)]" aria-hidden />
            <span className="sobre-solapa absolute inset-x-0 top-0 h-full bg-vino-hover" aria-hidden />
            <span className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2">
              <span className={`flex size-16 items-center justify-center rounded-full bg-marfil text-vino ring-4 ring-rosa/40 ${fase === "latido" ? "sobre-sello" : "transition-transform group-hover:scale-110"}`}>
                <Heart className="size-8 fill-current" aria-hidden />
              </span>
            </span>
          </button>
          <p className="mt-5 text-center font-carta text-lg font-bold text-vino">Para Luci</p>
          <p className="text-sm font-bold text-tinta-suave">
            {yaAbierta ? "Tócalo para leerla otra vez" : "Toca el sobre para abrirlo"}
          </p>
        </div>
      )}

      {verCarta && (
        <article className={`tarjeta px-5 py-8 sm:px-10 sm:py-12 ${fase === "guardando" ? "carta-guarda" : "carta-aparece"}`}>
          <TextoCarta texto={texto} />
          <div className="mt-8 flex justify-center">
            <button type="button" className="btn-claro" onClick={guardar} disabled={fase !== "abierto"}>
              Guardar en el sobre
            </button>
          </div>
        </article>
      )}
    </div>
  );
}
