import { asc } from "drizzle-orm";
import { db, plans } from "@/db";
import Planes from "./Planes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Planes · Luci & Rubén" };

export default async function PlanesPage() {
  const lista = await db().select().from(plans).orderBy(asc(plans.createdAt), asc(plans.id));
  return <Planes iniciales={lista} />;
}
