export const QUIEN_COOKIE = "lr_quien";
export const QUIEN_DIAS = 180;

export type Quien = "luci" | "ruben";

export function esQuien(v: string | undefined | null): v is Quien {
  return v === "luci" || v === "ruben";
}

export function nombreQuien(q: Quien) {
  return q === "luci" ? "Luci" : "Rubén";
}

export function otroQuien(q: Quien): Quien {
  return q === "luci" ? "ruben" : "luci";
}

/** Saludo y firma según quién escribe. */
export function placeholderCarta(autor: Quien) {
  return `${nombreQuien(otroQuien(autor))}:\nEscribe aquí tu carta…\nCon cariño,\n${nombreQuien(autor)}`;
}
