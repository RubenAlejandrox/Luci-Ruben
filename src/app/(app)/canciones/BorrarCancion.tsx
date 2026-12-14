"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { borrarCancion } from "./actions";

export default function BorrarCancion({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" aria-label="Eliminar canción" disabled={pending}
      className="cursor-pointer p-1.5 text-tinta-suave hover:text-vino"
      onClick={() => { if (confirm("¿Quitar esta canción?")) start(() => borrarCancion(id)); }}>
      <Trash2 className="size-4" aria-hidden />
    </button>
  );
}
