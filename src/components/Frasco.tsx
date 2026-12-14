"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { Heart, Plus, Shuffle } from "lucide-react";
import { agregarAlFrasco, marcarRazonMostrada } from "@/app/(app)/frasco/actions";
import { nombreQuien, otroQuien, type Quien } from "@/lib/quien";

export type RazonFlotante = { id: number; content: string; author: Quien };

type Vista = "para-mi" | "mias";
type Mazo = { orden: RazonFlotante[]; i: number };

/** Huecos de un montoncito de corazones, de abajo hacia arriba (left %, bottom %, giro). */
const HUECOS: [number, number, number][] = [
  [16, 3, -14], [33, 2, 8], [50, 3, -4], [67, 2, 12], [84, 3, -10],
  [24, 15, 10], [41, 14, -12], [58, 15, 6], [76, 14, -8],
  [16, 27, -6], [33, 26, 14], [50, 27, -10], [67, 26, 4], [84, 27, 10],
  [41, 38, 6], [58, 39, -14], [24, 39, -4], [76, 38, 12],
  [50, 50, -6],
];

const COLORES: Record<Quien, string[]> = {
  ruben: ["#6B1D2F", "#C98A97", "#8E3347", "#E3B2BC", "#A44E62"],
  luci: ["#EFD3D9", "#E3B2BC", "#F6E4E8", "#D7A3AE", "#F3D5DB"],
};

function cupoPara(ancho: number) {
  if (ancho < 380) return 14;
  return HUECOS.length;
}

function barajar(lista: RazonFlotante[]) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function textoVacio(tab: Vista, quien: Quien) {
  const otro = nombreQuien(otroQuien(quien));
  if (tab === "para-mi") return `${otro} todavía está llenando tu frasco 💌`;
  return `Tu frasco para ${otro} está vacío. Agrega la primera razón.`;
}

export default function Frasco({ razones, quien }: { razones: RazonFlotante[]; quien: Quien }) {
  const paraMi = otroQuien(quien);
  const [tab, setTab] = useState<Vista>("para-mi");
  const [opaco, setOpaco] = useState(true);
  const [escribiendo, setEscribiendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cupo, setCupo] = useState(HUECOS.length);
  const [, anotarTransicion] = useTransition();
  const [guardando, guardar] = useTransition();
  const [lista, aplicar] = useOptimistic(razones, (estado: RazonFlotante[], nuevas: RazonFlotante[]) => [...estado, ...nuevas]);
  const iniciales = razones.filter((r) => r.author === paraMi);
  const [razon, setRazon] = useState<RazonFlotante | null>(iniciales[0] ?? null);
  const mazos = useRef<Record<Quien, Mazo>>({ ruben: { orden: [], i: 0 }, luci: { orden: [], i: 0 } });
  const listaRef = useRef(lista);
  const form = useRef<HTMLFormElement>(null);
  const espera = useRef<number | null>(null);
  listaRef.current = lista;

  const autor: Quien = tab === "mias" ? quien : paraMi;
  const delFrasco = lista.filter((r) => r.author === autor);
  const colores = COLORES[autor];
  const recientes = delFrasco.filter((r) => r.id < 0);
  const visibles = [...recientes, ...delFrasco.filter((r) => r.id >= 0)].slice(0, cupo);

  function anotar(id: number) {
    if (id <= 0) return;
    anotarTransicion(() => {
      void marcarRazonMostrada(id);
    });
  }

  function asegurar(quienFrasco: Quien) {
    const actuales = listaRef.current.filter((r) => r.author === quienFrasco);
    const mazo = mazos.current[quienFrasco];
    const ids = new Set(mazo.orden.map((r) => r.id));
    const vigentes = new Set(actuales.map((r) => r.id));
    mazo.orden = [...mazo.orden.filter((r) => vigentes.has(r.id)), ...actuales.filter((r) => !ids.has(r.id))];
    if (mazo.i > mazo.orden.length) mazo.i = mazo.orden.length;
    return { mazo, actuales };
  }

  function siguiente(quienFrasco: Quien, evitar?: number) {
    const { mazo, actuales } = asegurar(quienFrasco);
    if (!actuales.length) return null;
    if (!mazo.orden.length || mazo.i >= mazo.orden.length) {
      let orden = barajar(actuales);
      if (orden.length > 1 && orden[0].id === evitar) orden = [...orden.slice(1), orden[0]];
      mazo.orden = orden;
      mazo.i = 0;
    }
    const elegida = mazo.orden[mazo.i];
    mazo.i += 1;
    return elegida ?? null;
  }

  useEffect(() => {
    const elegida = siguiente(paraMi);
    if (elegida) {
      setRazon(elegida);
      anotar(elegida.id);
    }
    return () => {
      if (espera.current) window.clearTimeout(espera.current);
    };
    // El sorteo es solo del cliente: en el HTML inicial va la primera razón para no desalinear la hidratación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const aplicarCupo = () => setCupo(cupoPara(window.innerWidth));
    aplicarCupo();
    window.addEventListener("resize", aplicarCupo);
    return () => window.removeEventListener("resize", aplicarCupo);
  }, []);

  function mostrar(quienFrasco: Quien) {
    const elegida = siguiente(quienFrasco, razon?.id);
    setRazon(elegida);
    if (elegida) anotar(elegida.id);
  }

  function cambiar(siguienteTab: Vista) {
    if (siguienteTab === tab) return;
    setOpaco(false);
    if (espera.current) window.clearTimeout(espera.current);
    espera.current = window.setTimeout(() => {
      setTab(siguienteTab);
      mostrar(siguienteTab === "mias" ? quien : paraMi);
      setOpaco(true);
    }, 220);
  }

  function sacar() {
    mostrar(autor);
  }

  function agregar(fd: FormData) {
    const lineas = String(fd.get("razones") ?? "")
      .split("\n")
      .map((l) => l.trim().replace(/^me gusta de ti que\s*/i, "").slice(0, 300))
      .filter(Boolean);
    if (!lineas.length) {
      setError("Escribe al menos una razón.");
      return;
    }
    const ahora = Date.now();
    const temporales = lineas.map((content, i) => ({ id: -(ahora + i), content, author: quien }));
    const anterior = razon;
    setRazon(temporales[0]);
    setError(null);
    guardar(async () => {
      aplicar(temporales);
      const r = await agregarAlFrasco(fd);
      if (r.error) {
        setError(r.error);
        setRazon(anterior);
      } else {
        form.current?.reset();
        setEscribiendo(false);
      }
    });
  }

  const prefijo = tab === "mias" ? "Le escribiste: me gusta de ti que…" : "Me gusta de ti que…";

  return (
    <section className="tarjeta">
      <h2 className="titulo-seccion mb-1"><Heart className="size-4" aria-hidden /> Frasco de razones</h2>
      <p className="mb-5 text-sm text-tinta-suave">Toca un corazoncito o saca uno al azar.</p>

      <div role="tablist" aria-label="Frascos" className="mb-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button type="button" role="tab" aria-selected={tab === "para-mi"} onClick={() => cambiar("para-mi")}
          className={`pildora w-full sm:w-auto ${tab === "para-mi" ? "pildora-activa" : "pildora-inactiva"}`}>
          Para mí
        </button>
        <button type="button" role="tab" aria-selected={tab === "mias"} onClick={() => cambiar("mias")}
          className={`pildora w-full sm:w-auto ${tab === "mias" ? "pildora-activa" : "pildora-inactiva"}`}>
          Las que escribí
        </button>
      </div>

      <div className={`transition-opacity duration-300 ${opaco ? "opacity-100" : "opacity-0"}`}>
        <div className="grid items-center gap-6 md:grid-cols-[minmax(0,290px)_1fr]">
          <div>
            <div className={autor === "luci" ? "frasco frasco-de-luci" : "frasco"} role="group" aria-label={`Frasco de ${nombreQuien(autor)}`}>
              <div className="frasco-tapa" aria-hidden />
              <div className="frasco-listón" aria-hidden />
              <div className="frasco-vidrio">
                {visibles.length === 0 ? (
                  <p className="absolute inset-0 grid place-items-center px-8 text-center text-sm font-semibold text-tinta-suave">
                    {textoVacio(tab, quien)}
                  </p>
                ) : (
                  visibles.map((r, i) => {
                    const [left, bottom, giro] = HUECOS[i];
                    const activa = razon?.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setRazon(r);
                          anotar(r.id);
                        }}
                        aria-label={`Razón ${i + 1}`}
                        aria-pressed={activa}
                        className={r.id < 0 ? "frasco-corazon frasco-corazon-nuevo" : "frasco-corazon"}
                        style={{ left: `${left}%`, bottom: `${bottom}%`, ["--giro" as string]: `${giro}deg` }}
                      >
                        <svg viewBox="0 0 24 24" className="size-9" aria-hidden>
                          <path
                            d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                            fill={colores[i % colores.length]}
                          />
                          <path d="M12 5v15" stroke="#FFFDF9" strokeOpacity=".35" strokeWidth="1" />
                        </svg>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            <p className="mt-3 text-center">
              <span className="chip normal-case tracking-normal">De {nombreQuien(autor)} para {nombreQuien(otroQuien(autor))}</span>
            </p>
          </div>

          <div className="text-center md:text-left">
            <div className="min-h-[7.5rem]" aria-live="polite">
              {delFrasco.length === 0 || razon === null || razon.author !== autor ? (
                <p className="pt-6 text-sm font-semibold text-tinta-suave">{textoVacio(tab, quien)}</p>
              ) : (
                <div key={razon.id} className="nota text-center">
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-rosa">{prefijo}</p>
                  <p className="font-display text-[clamp(1.2rem,4.6vw,1.55rem)] italic leading-snug text-tinta [overflow-wrap:anywhere]">
                    {razon.content}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col items-center gap-2">
              {delFrasco.length > 0 && (
                <button type="button" onClick={sacar} className="btn w-full sm:w-auto">
                  <Shuffle className="size-4" aria-hidden /> Sacar otro corazón
                </button>
              )}
              {tab === "mias" && (
                escribiendo ? (
                  <form ref={form} action={agregar} className="caja w-full space-y-2 p-4 text-left">
                    <label className="etiqueta" htmlFor="razones-frasco">Una por renglón, completando «Me gusta de ti que…»</label>
                    <textarea id="razones-frasco" name="razones" rows={4} className="campo resize-y" placeholder={"siempre me escuchas\nte ríes con los ojos"} />
                    {error && <p role="alert" className="text-sm font-bold text-vino">{error}</p>}
                    <div className="flex flex-wrap gap-2">
                      <button className="btn" disabled={guardando}>{guardando ? "Guardando…" : "Agregar al frasco"}</button>
                      <button type="button" className="btn-claro" onClick={() => { setEscribiendo(false); setError(null); }}>Cancelar</button>
                    </div>
                  </form>
                ) : (
                  <button type="button" className="btn-claro w-full sm:w-auto" onClick={() => setEscribiendo(true)}>
                    <Plus className="size-4" aria-hidden /> Agregar razones
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
