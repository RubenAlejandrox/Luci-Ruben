"use client";

import { useTransition } from "react";
import { canjearCupon } from "./actions";

export default function Canjear({ id, titulo }: { id: number; titulo: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className="btn w-full"
      onClick={() => { if (confirm(`¿Canjear «${titulo}»? Solo se puede usar una vez.`)) start(() => canjearCupon(id)); }}>
      {pending ? "Canjeando…" : "Canjear"}
    </button>
  );
}
