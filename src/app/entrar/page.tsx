import type { Metadata } from "next";
import { Heart } from "lucide-react";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Entrar · Luci & Rubén" };

export default function EntrarPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-3 py-8 [padding-left:max(0.75rem,env(safe-area-inset-left))] [padding-right:max(0.75rem,env(safe-area-inset-right))] sm:px-4 sm:py-10">
      <div className="tarjeta w-full max-w-sm text-center">
        <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-vino text-marfil">
          <Heart className="size-7 fill-current" />
        </span>
        <h1 className="font-display text-4xl font-semibold italic tracking-tight text-vino">Luci <span className="font-normal not-italic text-rosa">&amp;</span> Rubén</h1>
        <p className="mb-6 mt-1 text-sm text-tinta-suave">Un rincón solo para los dos.</p>
        <LoginForm />
      </div>
    </main>
  );
}
