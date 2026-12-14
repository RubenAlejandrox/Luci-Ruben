"use client";

import { usePathname } from "next/navigation";

/** En el inicio, el marco (header, nav, contenido, pie) entra con animación. */
export default function EntradaPagina({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <div className={path === "/" ? "entrada-sitio" : undefined}>{children}</div>;
}
