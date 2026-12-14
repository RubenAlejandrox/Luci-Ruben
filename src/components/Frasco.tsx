"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Heart, Shuffle } from "lucide-react";
import { sacarRazon } from "@/app/(app)/frasco/actions";

export type RazonFlotante = { id: number; content: string };

function maxPeces(ancho: number) {
  if (ancho < 400) return 6;
  if (ancho < 768) return 8;
  return 12;
}

/** Huecos de una rejilla dentro de la elipse interior, con un desvío fijo pequeño. */
function huecos(n: number) {
  const cols = n <= 6 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  return Array.from({ length: n }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const jx = (i % 3) - 1;
    const jy = ((i * 2) % 3) - 1;
    const left = 18 + ((col + 0.5) / cols) * 64 + jx;
    const top = 28 + ((row + 0.5) / rows) * 42 + jy;
    return {
      left: `${Math.min(82, Math.max(18, left))}%`,
      top: `${Math.min(70, Math.max(28, top))}%`,
      delay: `${(i % 5) * 0.4}s`,
      dur: `${4.2 + (i % 4) * 0.45}s`,
      rosa: i % 2 === 1,
      voltea: col % 2 === 0,
    };
  });
}

function Pez({ activo, voltea }: { activo: boolean; voltea: boolean }) {
  return (
    <svg
      viewBox="0 0 48 32"
      className={`size-11 ${voltea ? "-scale-x-100" : ""}`}
      aria-hidden
    >
      <path d="M10 16 1 7l2 9-2 9Z" fill="currentColor" />
      <ellipse cx="28" cy="16" rx="15" ry="10" fill="currentColor" stroke="#5E1929" strokeWidth="2" />
      <circle cx="35" cy="14" r="2.2" fill={activo ? "#6B1D2F" : "#FFFDF9"} />
    </svg>
  );
}

export default function Frasco({ razones }: { razones: RazonFlotante[] }) {
  const [razon, setRazon] = useState<string | null | undefined>(undefined);
  const [cupo, setCupo] = useState(12);
  const [pending, start] = useTransition();
  const pedido = useRef(false);

  const sacar = () => start(async () => setRazon(await sacarRazon()));

  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    sacar();
  }, []);

  useEffect(() => {
    const aplicar = () => setCupo(maxPeces(window.innerWidth));
    aplicar();
    window.addEventListener("resize", aplicar);
    return () => window.removeEventListener("resize", aplicar);
  }, []);

  const visibles = razones.slice(0, cupo);
  const puestos = huecos(visibles.length);

  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-1"><Heart className="size-5" aria-hidden /> Frasco de razones</h2>
      <p className="mb-4 text-sm font-bold text-tinta-suave">Toca un pececito o saca otra: es una pecera de cosas que me gustan de ti.</p>

      <div className="pecera" role="group" aria-label="Pecera de razones">
        <div className="pecera-boca" aria-hidden />
        <div className="pecera-vaso">
          <span className="pecera-burbuja pecera-burbuja-a" aria-hidden />
          <span className="pecera-burbuja pecera-burbuja-b" aria-hidden />
          <span className="pecera-burbuja pecera-burbuja-c" aria-hidden />
          {visibles.length === 0 ? (
            <p className="absolute inset-0 grid place-items-center px-8 text-center text-sm font-bold text-tinta-suave">
              La pecera está vacía. Las razones se agregan en Ajustes.
            </p>
          ) : (
            visibles.map((r, i) => {
              const p = puestos[i];
              const activa = razon === r.content;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRazon(r.content)}
                  aria-label={`Razón ${i + 1}`}
                  aria-pressed={activa}
                  className={`pecera-pez ${p.rosa ? "pecera-pez-rosa" : ""} ${activa ? "pecera-pez-activo" : ""}`}
                  style={{ left: p.left, top: p.top, animationDelay: p.delay, animationDuration: p.dur }}
                >
                  <Pez activo={activa} voltea={p.voltea} />
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="mt-4 min-h-[4.5rem] text-center" aria-live="polite">
        {razon === undefined ? (
          <p className="font-bold text-tinta-suave">Abriendo la pecera…</p>
        ) : razon === null ? (
          <p className="text-sm font-bold text-tinta-suave">Todavía no hay razones. Agréguenlas en Ajustes.</p>
        ) : (
          <p key={razon} className="pecera-frase carta-aparece font-carta font-bold text-tinta">
            <span className="text-tinta-suave">Me gusta de ti que </span>
            {razon}
          </p>
        )}
      </div>

      {razones.length > 0 && (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={sacar} disabled={pending} className="btn-claro w-full sm:w-auto">
            <Shuffle className="size-4" aria-hidden /> {pending ? "Buscando…" : "Sacar otra"}
          </button>
        </div>
      )}
    </section>
  );
}
