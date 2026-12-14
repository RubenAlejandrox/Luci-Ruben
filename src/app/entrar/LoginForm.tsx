"use client";

import { useActionState } from "react";
import { Heart, LockKeyhole } from "lucide-react";
import { login, type LoginState } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="clave" className="etiqueta">Nuestra clave</label>
        <input
          id="clave"
          name="clave"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          required
          autoFocus
          className="campo text-center text-lg tracking-[0.4em]"
        />
      </div>
      {state.error && (
        <p role="alert" className="border-[1.5px] border-vino-borde bg-vino-suave px-3 py-2 text-sm text-vino">
          {state.error}
        </p>
      )}
      <button className="btn w-full" disabled={pending}>
        {pending ? <Heart className="size-4 animate-pulse" /> : <LockKeyhole className="size-4" />}
        {pending ? "Abriendo…" : "Entrar"}
      </button>
    </form>
  );
}
