"use client";

import { useOptimistic, useTransition } from "react";
import { elegirQuien } from "./actions";
import { nombreQuien, type Quien } from "@/lib/quien";

const OPCIONES = ["luci", "ruben"] as const;

export default function ElegirQuien({ actual, grande = false }: { actual: Quien | null; grande?: boolean }) {
  const [pending, start] = useTransition();
  const [quien, fijar] = useOptimistic(actual, (_: Quien | null, q: Quien) => q);

  function elegir(q: Quien) {
    start(async () => {
      fijar(q);
      await elegirQuien(q);
    });
  }

  if (grande) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {OPCIONES.map((q) => (
          <button
            key={q}
            type="button"
            disabled={pending}
            onClick={() => elegir(q)}
            className={`${q === "luci" ? "btn" : "btn-claro"} min-h-24 w-full text-lg`}
          >
            Soy {nombreQuien(q)}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div role="group" aria-label="En este dispositivo soy" className="flex flex-wrap gap-2">
      {OPCIONES.map((q) => (
        <button
          key={q}
          type="button"
          disabled={pending}
          onClick={() => elegir(q)}
          className={`pildora ${quien === q ? "pildora-activa" : "pildora-inactiva"}`}
        >
          {nombreQuien(q)}
        </button>
      ))}
    </div>
  );
}
