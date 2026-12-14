import Link from "next/link";
import { Heart, Settings } from "lucide-react";
import EntradaPagina from "@/components/EntradaPagina";
import Nav from "@/components/Nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marco">
      <EntradaPagina>
        <header className="mb-5 pt-2 text-center sm:mb-6">
          <Link href="/" className="inline-flex flex-col items-center">
            <span className="mb-2 grid size-10 place-items-center rounded-full bg-vino text-marfil">
              <Heart className="size-5 fill-current" aria-hidden />
            </span>
            <span className="font-display text-[2.4rem] font-semibold italic leading-none tracking-tight text-vino sm:text-5xl">
              Luci <span className="font-normal not-italic text-rosa">&amp;</span> Rubén
            </span>
          </Link>
          <p className="mt-2 text-sm font-semibold tracking-wide text-tinta-suave">Cada reencuentro cuenta</p>
        </header>
        <div className="mb-5">
          <Nav />
        </div>
        <main>{children}</main>
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-semibold text-tinta-suave">
          <span className="inline-flex items-center gap-1.5">
            Hecho con <Heart className="size-3 fill-vino text-vino" aria-label="amor" /> por Rubén
          </span>
          <Link href="/ajustes" className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 hover:bg-vino-suave hover:text-vino">
            <Settings className="size-3.5" aria-hidden /> Ajustes
          </Link>
        </footer>
      </EntradaPagina>
    </div>
  );
}
