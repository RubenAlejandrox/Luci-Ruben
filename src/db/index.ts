import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let cached: NeonHttpDatabase<typeof schema> | undefined;

// Conexión perezosa: no falla en el build si aún no hay DATABASE_URL.
export function db() {
  if (!cached) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Falta DATABASE_URL en las variables de entorno.");
    cached = drizzle(neon(url), { schema });
  }
  return cached;
}

export * from "./schema";
