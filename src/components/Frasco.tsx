"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Heart, Shuffle } from "lucide-react";
import { sacarRazon } from "@/app/(app)/frasco/actions";

function DibujoFrasco() {
  return (
    <svg viewBox="0 0 80 100" className="h-24 w-20 shrink-0" aria-hidden>
      <rect x="22" y="4" width="36" height="12" fill="#6B1D2F" />
      <path d="M18 18h44v8c8 4 12 12 12 22v40a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V48c0-10 4-18 12-22z" fill="#FFFDF9" stroke="#5E1929" strokeWidth="3" />
      {[
        [22, 70, 1], [40, 60, 1.2], [54, 76, 0.9], [30, 84, 0.8], [48, 88, 1], [18, 54, 0.7], [58, 56, 0.8],
      ].map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x - 7 * s} ${y - 7 * s}) scale(${s * 0.6})`} fill={i % 2 ? "#6B1D2F" : "#C98A97"}
          d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      ))}
    </svg>
  );
}

export default function Frasco() {
  const [razon, setRazon] = useState<string | null | undefined>(undefined);
  const [pending, start] = useTransition();
  const pedido = useRef(false);

  const sacar = () => start(async () => setRazon(await sacarRazon()));

  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    sacar();
  }, []);

  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-4"><Heart className="size-5" aria-hidden /> Frasco de razones</h2>
      <div className="flex items-center gap-4">
        <DibujoFrasco />
        <div className="min-w-0 flex-1">
          {razon === undefined ? (
            <p className="text-tinta-suave">Abriendo el frasco…</p>
          ) : razon === null ? (
            <p className="text-sm text-tinta-suave">El frasco está vacío por ahora. Las razones se agregan en Ajustes.</p>
          ) : (
            <p key={razon} className="carta-aparece font-carta text-lg leading-snug">
              <span className="text-tinta-suave">Me gusta de ti que </span>{razon}
            </p>
          )}
        </div>
      </div>
      {razon && (
        <button type="button" onClick={sacar} disabled={pending} className="btn-claro mt-4 w-full sm:w-auto">
          <Shuffle className="size-4" aria-hidden /> {pending ? "Buscando…" : "Sacar otra"}
        </button>
      )}
    </section>
  );
}
