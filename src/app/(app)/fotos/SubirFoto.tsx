"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { subirFoto } from "./actions";

/** Reduce la foto a 1600 px por lado y la convierte a JPEG (~300–700 KB). */
async function comprimir(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * escala);
  canvas.height = Math.round(bmp.height * escala);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((ok, mal) => canvas.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo comprimir"))), "image/jpeg", 0.82));
}

export default function SubirFoto() {
  const [abierto, setAbierto] = useState(false);
  const [vista, setVista] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  function enviar(fd: FormData) {
    setError(null);
    const file = fd.get("foto");
    if (!(file instanceof File) || file.size === 0) return setError("Elige una foto.");
    start(async () => {
      try {
        const blob = await comprimir(file);
        fd.set("foto", new File([blob], "foto.jpg", { type: "image/jpeg" }));
      } catch {
        return setError("No pude leer esa imagen. Prueba con una JPG o PNG.");
      }
      const r = await subirFoto(fd);
      if (r.error) return setError(r.error);
      form.current?.reset();
      setVista(null);
      setAbierto(false);
    });
  }

  if (!abierto) {
    return (
      <button type="button" onClick={() => setAbierto(true)} className="btn w-full sm:w-auto">
        <ImagePlus className="size-4" aria-hidden /> Subir foto
      </button>
    );
  }

  return (
    <form ref={form} action={enviar} className="caja space-y-4 p-4 sm:p-5">
      <label className="flex min-h-40 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-dashed border-rosa/70 bg-marfil">
        {vista ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt="Vista previa" className="max-h-64 object-contain" />
        ) : (
          <span className="flex flex-col items-center gap-1 text-sm font-bold text-vino"><ImagePlus className="size-7" aria-hidden /> Elegir foto</span>
        )}
        <input name="foto" type="file" accept="image/*" className="sr-only" required
          onChange={(e) => { const f = e.target.files?.[0]; setVista(f ? URL.createObjectURL(f) : null); }} />
      </label>
      <div>
        <label className="etiqueta" htmlFor="frase">Frase</label>
        <input id="frase" name="frase" maxLength={200} className="campo" placeholder="Lo que recuerdas de ese momento" />
      </div>
      <div>
        <label className="etiqueta" htmlFor="fecha">Fecha</label>
        <input id="fecha" name="fecha" type="date" className="campo" />
      </div>
      {error && <p role="alert" className="text-sm font-bold text-vino">{error}</p>}
      <div className="flex gap-2">
        <button className="btn flex-1" disabled={pending}><Upload className="size-4" aria-hidden /> {pending ? "Subiendo…" : "Guardar"}</button>
        <button type="button" className="btn-claro" onClick={() => { setAbierto(false); setVista(null); setError(null); }}>Cancelar</button>
      </div>
    </form>
  );
}
