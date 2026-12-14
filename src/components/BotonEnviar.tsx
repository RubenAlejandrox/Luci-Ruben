"use client";

import { useFormStatus } from "react-dom";

export default function BotonEnviar({
  children,
  pendiente = "Guardando…",
  claro = false,
  className = "",
}: {
  children: React.ReactNode;
  pendiente?: string;
  claro?: boolean;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${claro ? "btn-claro" : "btn"} ${className}`}>
      {pending ? pendiente : children}
    </button>
  );
}
