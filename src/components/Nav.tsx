"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Gift, Home, ListChecks, Mail, MailOpen, Music } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Inicio", Icon: Home },
  { href: "/carta", label: "Carta", Icon: Mail },
  { href: "/planes", label: "Planes", Icon: ListChecks },
  { href: "/fotos", label: "Fotos", Icon: Camera },
  { href: "/canciones", label: "Canciones", Icon: Music },
  { href: "/cartas", label: "Ábreme cuando…", Icon: MailOpen },
  { href: "/cupones", label: "Cupones", Icon: Gift },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Secciones" className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {ITEMS.map(({ href, label, Icon }) => {
          const activo = href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={activo ? "page" : undefined}
                className={`inline-flex items-center gap-2 whitespace-nowrap border-2 border-vino-borde px-3.5 py-2 text-sm font-bold ${
                  activo ? "bg-vino text-marfil" : "bg-marfil text-tinta hover:bg-vino-suave"
                }`}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
