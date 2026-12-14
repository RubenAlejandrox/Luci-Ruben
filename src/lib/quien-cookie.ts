import "server-only";
import { cookies } from "next/headers";
import { QUIEN_COOKIE, esQuien, type Quien } from "./quien";

export async function quienDelDispositivo(): Promise<Quien | null> {
  const valor = (await cookies()).get(QUIEN_COOKIE)?.value;
  return esQuien(valor) ? valor : null;
}
