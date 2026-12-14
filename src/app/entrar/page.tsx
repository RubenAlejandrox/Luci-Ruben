import type { Metadata } from "next";
import Image from "next/image";
import LoginForm from "./LoginForm";
import fondo from "./fondo-login.png";

export const metadata: Metadata = { title: "Entrar · Luci & Rubén" };

export default function EntrarPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-3 py-3 [padding-left:max(0.75rem,env(safe-area-inset-left))] [padding-right:max(0.75rem,env(safe-area-inset-right))] sm:px-4 sm:py-10">
      <div className="tarjeta w-full max-w-md text-center">
        <h1 className="font-display text-4xl font-semibold italic tracking-tight text-vino">Luci <span className="font-normal not-italic text-rosa">&amp;</span> Rubén</h1>
        <p className="mt-1 text-sm text-tinta-suave">Un rincón solo para los dos.</p>
        <Image
          src={fondo}
          alt="Te amo corazón, de Rubén"
          priority
          placeholder="blur"
          className="login-ilustracion mt-2 h-auto w-full rounded-2xl mix-blend-multiply"
        />
        <div className="mt-4">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
