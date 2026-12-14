"use client";

import { useState } from "react";
import { CANCIONES_DEDICADAS } from "@/content/canciones-dedicadas";
import DiscoPlayer from "./DiscoPlayer";

export default function DiscosDedicados() {
  const [activa, setActiva] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {CANCIONES_DEDICADAS.map((c) => (
        <DiscoPlayer
          key={c.id}
          cancion={c}
          tocando={activa === c.id}
          onPlay={() => setActiva(c.id)}
          onPause={() => setActiva((id) => (id === c.id ? null : id))}
        />
      ))}
    </div>
  );
}
