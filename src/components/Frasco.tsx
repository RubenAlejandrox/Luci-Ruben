"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Heart, Shuffle } from "lucide-react";
import { sacarRazon } from "@/app/(app)/frasco/actions";

export type RazonFlotante = { id: number; content: string };

/** Huecos de un montoncito de corazones, de abajo hacia arriba (left %, bottom %, giro). */
const HUECOS: [number, number, number][] = [
  [16, 3, -14], [33, 2, 8], [50, 3, -4], [67, 2, 12], [84, 3, -10],
  [24, 15, 10], [41, 14, -12], [58, 15, 6], [76, 14, -8],
  [16, 27, -6], [33, 26, 14], [50, 27, -10], [67, 26, 4], [84, 27, 10],
  [41, 38, 6], [58, 39, -14], [24, 39, -4], [76, 38, 12],
  [50, 50, -6],
];

const COLORES = ["#6B1D2F", "#C98A97", "#8E3347", "#E3B2BC", "#A44E62"];

function cupoPara(ancho: number) {
  if (ancho < 380) return 14;
  return HUECOS.length;
}

export default function Frasco({ razones }: { razones: RazonFlotante[] }) {
  const [razon, setRazon] = useState<string | null | undefined>(undefined);
  const [cupo, setCupo] = useState(HUECOS.length);
  const [pending, start] = useTransition();
  const pedido = useRef(false);

  const sacar = () => start(async () => setRazon(await sacarRazon()));

  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    sacar();
  }, []);

  useEffect(() => {
    const aplicar = () => setCupo(cupoPara(window.innerWidth));
    aplicar();
    window.addEventListener("resize", aplicar);
    return () => window.removeEventListener("resize", aplicar);
  }, []);

  const visibles = razones.slice(0, cupo);

  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-1"><Heart className="size-4" aria-hidden /> Frasco de razones</h2>
      <p className="mb-6 text-sm text-tinta-suave">Toca un corazoncito o saca uno al azar.</p>

      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,290px)_1fr]">
        <div className="frasco" role="group" aria-label="Frasco de razones">
          <div className="frasco-tapa" aria-hidden />
          <div className="frasco-listón" aria-hidden />
          <div className="frasco-vidrio">
            {visibles.length === 0 ? (
              <p className="absolute inset-0 grid place-items-center px-8 text-center text-sm font-semibold text-tinta-suave">
                El frasco está vacío. Las razones se agregan en Ajustes.
              </p>
            ) : (
              visibles.map((r, i) => {
                const [left, bottom, giro] = HUECOS[i];
                const activa = razon === r.content;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRazon(r.content)}
                    aria-label={`Razón ${i + 1}`}
                    aria-pressed={activa}
                    className="frasco-corazon"
                    style={{ left: `${left}%`, bottom: `${bottom}%`, ["--giro" as string]: `${giro}deg` }}
                  >
                    <svg viewBox="0 0 24 24" className="size-9" aria-hidden>
                      <path
                        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                        fill={COLORES[i % COLORES.length]}
                      />
                      <path d="M12 5v15" stroke="#FFFDF9" strokeOpacity=".35" strokeWidth="1" />
                    </svg>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="text-center md:text-left">
          <div className="min-h-[7.5rem]" aria-live="polite">
            {razon === undefined ? (
              <p className="pt-6 text-tinta-suave">Abriendo el frasco…</p>
            ) : razon === null ? (
              <p className="pt-6 text-sm text-tinta-suave">Todavía no hay razones. Agréguenlas en Ajustes.</p>
            ) : (
              <div key={razon} className="nota text-center">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-rosa">Me gusta de ti que…</p>
                <p className="font-display text-[clamp(1.2rem,4.6vw,1.55rem)] italic leading-snug text-tinta [overflow-wrap:anywhere]">
                  {razon}
                </p>
              </div>
            )}
          </div>

          {razones.length > 0 && (
            <div className="mt-5 flex justify-center">
              <button type="button" onClick={sacar} disabled={pending} className="btn w-full sm:w-auto">
                <Shuffle className="size-4" aria-hidden /> {pending ? "Buscando…" : "Sacar otro corazón"}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
