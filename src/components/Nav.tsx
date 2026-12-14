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
    <nav aria-label="Secciones">
      <ul className="flex flex-wrap justify-center gap-2">
        {ITEMS.map(({ href, label, Icon }) => {
          const es = href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={es ? "page" : undefined}
                className={`pildora ${es ? "pildora-activa" : "pildora-inactiva"}`}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
