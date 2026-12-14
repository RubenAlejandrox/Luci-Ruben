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
        <p role="alert" className="rounded-2xl bg-vino-suave px-4 py-2.5 text-sm font-semibold text-vino">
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
