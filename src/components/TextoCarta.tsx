/** Muestra una carta respetando el texto exacto: saludo, párrafos y firma. */
export default function TextoCarta({ texto }: { texto: string }) {
  const lineas = texto.split("\n").map((l) => l.trim()).filter(Boolean);
  const cierre = lineas.length >= 4 && /,$/.test(lineas[lineas.length - 2]);
  const saludo = /:$/.test(lineas[0] ?? "") ? lineas[0] : null;
  const cuerpo = lineas.slice(saludo ? 1 : 0, cierre ? -2 : undefined);

  return (
    <div className="font-carta text-[17px] font-bold leading-relaxed text-tinta sm:text-[18px]">
      {saludo && <p className="mb-4 text-xl font-bold text-vino">{saludo}</p>}
      {cuerpo.map((p, i) => (
        <p key={i} className="mb-4 indent-6 font-bold">{p}</p>
      ))}
      {cierre && (
        <div className="mt-8 text-right font-bold">
          <p>{lineas[lineas.length - 2]}</p>
          <p className="mt-1 text-2xl italic text-vino">{lineas[lineas.length - 1]}</p>
        </div>
      )}
    </div>
  );
}
