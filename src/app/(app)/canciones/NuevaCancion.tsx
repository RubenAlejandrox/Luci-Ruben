"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { agregarCancion, type EstadoCancion } from "./actions";

export default function NuevaCancion() {
  const [abierto, setAbierto] = useState(false);
  const [estado, accion, pending] = useActionState<EstadoCancion, FormData>(agregarCancion, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado.ok) { form.current?.reset(); setAbierto(false); }
  }, [estado.ok]);

  if (!abierto) {
    return <button type="button" className="btn w-full sm:w-auto" onClick={() => setAbierto(true)}><Plus className="size-4" aria-hidden /> Dedicar una canción</button>;
  }

  return (
    <form ref={form} action={accion} className="caja space-y-4 p-4 sm:p-5">
      <fieldset>
        <legend className="etiqueta">¿Quién la dedica?</legend>
        <div className="grid grid-cols-2 gap-2">
          {[["ruben", "Rubén → Luci"], ["luci", "Luci → Rubén"]].map(([v, l]) => (
            <label key={v} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-vino/15 bg-marfil px-3 py-2.5 text-sm font-bold has-[:checked]:bg-vino has-[:checked]:text-marfil">
              <input type="radio" name="quien" value={v} required className="accent-vino" /> {l}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="etiqueta" htmlFor="titulo">Canción</label>
        <input id="titulo" name="titulo" required maxLength={150} className="campo" placeholder="Nombre y artista" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="enlace">Enlace de YouTube o Spotify</label>
        <input id="enlace" name="enlace" type="url" required className="campo" placeholder="https://open.spotify.com/track/…" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="porque">¿Por qué esta canción?</label>
        <textarea id="porque" name="porque" rows={3} maxLength={600} className="campo resize-y" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="fecha">Fecha en que la dedicó</label>
        <input id="fecha" name="fecha" type="date" className="campo" />
      </div>
      {estado.error && <p role="alert" className="text-sm font-bold text-vino">{estado.error}</p>}
      <div className="flex gap-2">
        <button className="btn flex-1" disabled={pending}>{pending ? "Guardando…" : "Guardar"}</button>
        <button type="button" className="btn-claro" onClick={() => setAbierto(false)}>Cancelar</button>
      </div>
    </form>
  );
}
