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
    return <p className="font-display text-2xl italic text-vino">¡Llegó el día! A disfrutar juntos.</p>;
  }

  const p = partes(ahora === null ? 0 : objetivo - ahora);
  return (
    <div className="grid grid-cols-4 gap-[clamp(0.25rem,1vw,0.5rem)]" aria-live="off">
      {Object.entries(p).map(([k, v]) => (
        <div key={k} className="caja min-w-0 bg-crema-tinte/60 px-0.5 py-[clamp(0.35rem,1.4vw,0.75rem)] text-center">
          <div className="text-[clamp(1.15rem,6.2vw,2.25rem)] font-display font-semibold tabular-nums leading-none text-vino">
            {ahora === null ? "–" : String(v).padStart(k === "días" ? 1 : 2, "0")}
          </div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-tinta-suave">{k}</div>
        </div>
      ))}
    </div>
  );
}
