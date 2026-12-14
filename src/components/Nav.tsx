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
    <nav aria-label="Secciones" className="border-2 border-vino-borde bg-marfil p-2">
      <ul className="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
        {ITEMS.map(({ href, label, Icon }) => {
          const es = href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
          return (
            <li key={href} className="min-w-0 md:w-auto">
              <Link
                href={href}
                aria-current={es ? "page" : undefined}
                className={`flex min-h-11 w-full items-center justify-center gap-2 border-2 border-vino-borde px-2 py-2 text-center text-sm font-bold md:w-auto md:px-3.5 ${
                  es ? "bg-vino text-marfil" : "bg-crema text-tinta hover:bg-vino-suave"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="min-w-0">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
