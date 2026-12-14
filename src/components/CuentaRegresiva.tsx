"use client";

import { useEffect, useState } from "react";

function partes(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { días: Math.floor(s / 86400), horas: Math.floor((s % 86400) / 3600), min: Math.floor((s % 3600) / 60), seg: s % 60 };
}

export default function CuentaRegresiva({ hasta }: { hasta: string }) {
  const objetivo = Date.parse(hasta);
  const [ahora, setAhora] = useState<number | null>(null);

  useEffect(() => {
    setAhora(Date.now());
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (ahora !== null && objetivo - ahora <= 0) {
    return <p className="font-carta text-2xl text-vino">¡Llegó el día! A disfrutar juntos.</p>;
  }

  const p = partes(ahora === null ? 0 : objetivo - ahora);
  return (
    <div className="grid grid-cols-4 gap-2" aria-live="off">
      {Object.entries(p).map(([k, v]) => (
        <div key={k} className="border-2 border-vino-borde bg-crema-tinte py-3 text-center">
          <div className="text-3xl font-extrabold tabular-nums text-vino sm:text-4xl">
            {ahora === null ? "–" : String(v).padStart(k === "días" ? 1 : 2, "0")}
          </div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-tinta-suave">{k}</div>
        </div>
      ))}
    </div>
  );
}
