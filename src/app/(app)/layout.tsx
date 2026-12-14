import Link from "next/link";
import { Heart, Settings } from "lucide-react";
import EntradaPagina from "@/components/EntradaPagina";
import Nav from "@/components/Nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marco">
      <EntradaPagina>
      <header className="tarjeta mb-4">
        <Link href="/" className="inline-flex items-center gap-1.5 border-[1.5px] border-vino-borde bg-vino px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-marfil">
          <Heart className="size-3.5 fill-current" aria-hidden /> Luci &amp; Rubén
        </Link>
        <p className="mt-3 text-[15px] font-bold text-tinta-suave">Cada reencuentro cuenta.</p>
      </header>
      <div className="mb-4">
        <Nav />
      </div>
      <main>{children}</main>
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-tinta-suave">
        <span className="inline-flex items-center gap-1.5">
          Hecho con <Heart className="size-3 fill-vino text-vino" aria-label="amor" /> por Rubén
        </span>
        <Link href="/ajustes" className="inline-flex min-h-11 items-center gap-1 hover:text-vino">
          <Settings className="size-3.5" aria-hidden /> Ajustes
        </Link>
      </footer>
      </EntradaPagina>
    </div>
  );
}
