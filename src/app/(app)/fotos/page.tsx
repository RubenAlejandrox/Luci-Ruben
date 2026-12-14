import { desc, sql } from "drizzle-orm";
import { Camera } from "lucide-react";
import { db, photos } from "@/db";
import { fechaLarga } from "@/lib/fecha";
import Galeria from "./Galeria";
import SubirFoto from "./SubirFoto";

export const dynamic = "force-dynamic";
export const metadata = { title: "Fotos · Luci & Rubén" };

export default async function FotosPage() {
  const fotos = await db().select().from(photos)
    .orderBy(sql`${photos.takenOn} desc nulls last`, desc(photos.createdAt));
  const fechas = Object.fromEntries(fotos.filter((f) => f.takenOn).map((f) => [f.id, fechaLarga(f.takenOn!)]));

  return (
    <section className="tarjeta">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-borde-suave pb-3.5">
        <h2 className="titulo-seccion"><Camera className="size-5" aria-hidden /> Nuestras fotos</h2>
        <span className="text-sm text-tinta-suave">{fotos.length} {fotos.length === 1 ? "foto" : "fotos"}</span>
      </div>
      <div className="mb-5"><SubirFoto /></div>
      {fotos.length === 0 ? <p className="vacio">Aquí van a vivir sus fotos. Sube la primera.</p> : <Galeria fotos={fotos} fechas={fechas} />}
    </section>
  );
}
