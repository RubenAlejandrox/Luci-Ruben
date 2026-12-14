export default function Cargando() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando">
      <div className="h-44 animate-pulse rounded-[var(--radius-tarjeta)] bg-crema-tinte" />
      <div className="h-32 animate-pulse rounded-[var(--radius-tarjeta)] bg-crema-tinte" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-[var(--radius-tarjeta)] bg-crema-tinte" />
        <div className="h-28 animate-pulse rounded-[var(--radius-tarjeta)] bg-crema-tinte" />
      </div>
    </div>
  );
}
