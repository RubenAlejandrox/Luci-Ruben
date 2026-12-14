// Crea las tablas y carga el contenido inicial.
// Uso: npm run db:setup   (lee DATABASE_URL de .env.local)
// Se puede correr varias veces: solo agrega lo que falta.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CARTA_PRINCIPAL } from "../src/content/carta.mjs";

const ABREME = ["Cuando me extrañes", "Cuando tengas un mal día", "Cuando no puedas dormir"];
const CUPONES = ["Una cena", "Un masaje", "Elegir la película"];

// Ideas de ejemplo del prototipo. Se pueden borrar desde la app.
const PLANES = [
  ["ruben", "Noche de jazz y coctelería"],
  ["ruben", "Ruta al aire libre y mirador al atardecer"],
  ["ruben", "Tarde de videojuegos o arcade y pizza"],
  ["ruben", "Cocinar juntos una cena especial"],
  ["ruben", "Escapada espontánea a un rincón nuevo"],
  ["luci", "Picnic al aire libre"],
  ["luci", "Taller o tarde de cerámica o pintura"],
  ["luci", "Desayuno o brunch sin prisas"],
  ["luci", "Tarde de café, postres y librerías"],
  ["luci", "Sesión casera de autocuidado"],
  ["pendientes", "Ver el amanecer con café caliente"],
  ["pendientes", "Ir a un concierto íntimo o festival local"],
  ["pendientes", "Ruta de heladerías"],
  ["pendientes", "Caminar sin mapa por la ciudad"],
  ["pendientes", "Armar un Lego o rompecabezas juntos"],
  ["videos", "El abrazo del reencuentro en cámara rápida", "https://www.tiktok.com/tag/longdistancereunion"],
  ["videos", "Mini vlog del día juntos", "https://www.tiktok.com/tag/couplevlog"],
  ["videos", "Transición antes y después de arreglarnos", "https://www.instagram.com/explore/tags/coupletransition/"],
  ["videos", "Caminando de la mano y despedida", "https://www.instagram.com/explore/tags/couplegoals/"],
  ["fotos", "Selfie frente al espejo antes de salir", "https://www.instagram.com/explore/tags/mirrorselfiecouple/"],
  ["fotos", "Foto espontánea riéndonos", "https://www.instagram.com/explore/tags/candidcouple/"],
  ["fotos", "Manos entrelazadas", "https://www.instagram.com/explore/tags/holdinghands/"],
  ["fotos", "Siluetas al atardecer", "https://www.instagram.com/explore/tags/sunsetcouple/"],
];

/** @param {(text: string, params?: unknown[]) => Promise<{ rows?: any[] } | any[]>} query */
export async function setup(query) {
  const rows = async (text, params) => {
    const r = await query(text, params);
    return Array.isArray(r) ? r : r.rows;
  };
  const count = async (table, where = "") =>
    Number((await rows(`select count(*)::int as n from ${table} ${where}`))[0].n);

  const schema = readFileSync(fileURLToPath(new URL("../db/schema.sql", import.meta.url)), "utf8");
  const statements = schema
    .replace(/--.*$/gm, "")
    .split(/;\s*$/m)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const s of statements) await query(s);
  console.log(`✓ ${statements.length} instrucciones de esquema aplicadas`);

  await query("insert into settings (id) values (1) on conflict (id) do nothing");

  if ((await count("letters", "where kind = 'principal'")) === 0) {
    await query("insert into letters (kind, title, body) values ('principal', 'Para Luci', $1)", [CARTA_PRINCIPAL]);
    console.log("✓ Carta principal cargada");
  }
  if ((await count("letters", "where kind = 'abreme'")) === 0) {
    for (const t of ABREME) await query("insert into letters (kind, title) values ('abreme', $1)", [t]);
    console.log("✓ Cartas «ábreme cuando…» creadas (vacías: escríbelas en Ajustes)");
  }
  if ((await count("coupons")) === 0) {
    for (const t of CUPONES) await query("insert into coupons (title) values ($1)", [t]);
    console.log("✓ Cupones creados");
  }
  if ((await count("plans")) === 0) {
    for (const [c, t, l] of PLANES)
      await query("insert into plans (category, content, link) values ($1, $2, $3)", [c, t, l ?? null]);
    console.log("✓ Planes de ejemplo cargados");
  }
  console.log("Listo.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Falta DATABASE_URL. Cópiala de Neon a .env.local");
    process.exit(1);
  }
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(url);
  await setup((text, params) => sql.query(text, params ?? []));
}
