"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Pause, Play, RotateCcw, RotateCw, Volume2 } from "lucide-react";
import type { CANCIONES_DEDICADAS } from "@/content/canciones-dedicadas";

type Cancion = (typeof CANCIONES_DEDICADAS)[number];

function mmss(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const seg = Math.floor(s % 60);
  return `${m}:${String(seg).padStart(2, "0")}`;
}

function duracionDe(el: HTMLAudioElement) {
  const d = el.duration;
  return Number.isFinite(d) && d > 0 ? d : 0;
}

export default function DiscoPlayer({
  cancion,
  tocando,
  onPlay,
  onPause,
}: {
  cancion: Cancion;
  tocando: boolean;
  onPlay: () => void;
  onPause: () => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [duracion, setDuracion] = useState(0);
  const [actual, setActual] = useState(0);
  const [volumen, setVolumen] = useState(1);

  function sincronizar() {
    const el = audio.current;
    if (!el) return;
    setActual(el.currentTime);
    const d = duracionDe(el);
    if (d) setDuracion(d);
  }

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    if (tocando) {
      void el.play().catch(() => {
        el.pause();
        onPause();
      });
    } else {
      el.pause();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tocando]);

  function alternar() {
    if (tocando) onPause();
    else onPlay();
  }

  function saltar(seg: number) {
    const el = audio.current;
    if (!el) return;
    const tope = duracionDe(el) || duracion;
    const siguiente = Math.max(0, el.currentTime + seg);
    el.currentTime = tope ? Math.min(siguiente, tope) : siguiente;
    setActual(el.currentTime);
    if (!tocando) onPlay();
  }

  function buscar(v: number) {
    const el = audio.current;
    if (!el) return;
    el.currentTime = v;
    setActual(v);
  }

  const tope = duracion || Math.max(actual, 0.1);

  return (
    <article className="flex h-full min-w-0 flex-col items-center border-2 border-vino-borde bg-marfil p-4 sm:p-5">
      <span className="mb-3 inline-block border-2 border-vino-borde bg-vino px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-marfil">
        {cancion.etiqueta}
      </span>

      <button
        type="button"
        onClick={alternar}
        aria-label={tocando ? `Pausar ${cancion.titulo}` : `Reproducir ${cancion.titulo}`}
        className="relative mx-auto aspect-square w-[min(68vw,240px)] cursor-pointer rounded-full border-2 border-vino-borde md:w-[min(36vw,250px)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cancion.disco}
          alt=""
          width={800}
          height={800}
          className={`disco-vinilo h-full w-full rounded-full object-cover ${tocando ? "girando" : ""}`}
        />
      </button>

      <h3 className="mt-4 text-center font-bold leading-tight">{cancion.titulo}</h3>
      <p className="text-center text-sm font-bold text-tinta-suave">{cancion.artista}</p>

      <audio
        ref={audio}
        src={cancion.audio}
        preload="auto"
        onLoadedMetadata={sincronizar}
        onDurationChange={sincronizar}
        onCanPlay={sincronizar}
        onTimeUpdate={sincronizar}
        onEnded={onPause}
      />

      <div className="mt-4 flex w-full items-center justify-center gap-2">
        <button type="button" className="btn-claro px-3" aria-label="Retroceder 10 segundos" onClick={() => saltar(-10)}>
          <RotateCcw className="size-4" aria-hidden />
          <span className="text-xs">10</span>
        </button>
        <button type="button" className="btn px-4" aria-label={tocando ? "Pausar" : "Reproducir"} onClick={alternar}>
          {tocando ? <Pause className="size-5 fill-current" aria-hidden /> : <Play className="size-5 fill-current" aria-hidden />}
        </button>
        <button type="button" className="btn-claro px-3" aria-label="Adelantar 10 segundos" onClick={() => saltar(10)}>
          <RotateCw className="size-4" aria-hidden />
          <span className="text-xs">10</span>
        </button>
      </div>

      <div className="mt-3 w-full min-w-0">
        <input
          type="range"
          min={0}
          max={tope}
          step={0.1}
          value={Math.min(actual, tope)}
          aria-label="Posición de la canción"
          className="disco-barra relative z-10 w-full"
          onChange={(e) => buscar(Number(e.target.value))}
        />
        <div className="mt-1 flex justify-between text-[11px] font-bold tabular-nums text-tinta-suave">
          <span>{mmss(actual)}</span>
          <span>{duracion ? mmss(duracion) : "—:—"}</span>
        </div>
      </div>

      <label className="mt-2 flex w-full items-center gap-2">
        <Volume2 className="size-4 shrink-0 text-vino" aria-hidden />
        <span className="sr-only">Volumen</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volumen}
          aria-label="Volumen"
          className="disco-barra w-full"
          onChange={(e) => {
            const v = Number(e.target.value);
            setVolumen(v);
            if (audio.current) audio.current.volume = v;
          }}
        />
      </label>

      <a
        href={cancion.spotify}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-claro mt-3 w-full text-sm"
      >
        <ExternalLink className="size-4" aria-hidden /> Escuchar en Spotify
      </a>
    </article>
  );
}
