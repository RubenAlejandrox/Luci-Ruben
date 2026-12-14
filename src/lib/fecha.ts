// Toda la app trabaja en hora del centro de México (sin horario de verano desde 2022).
export const TZ = "America/Mexico_City";
export const TZ_OFFSET = "-06:00";

/** 'YYYY-MM-DD' de hoy en México. */
export function hoyMx() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

/** Días completos entre una fecha 'YYYY-MM-DD' y hoy. */
export function diasDesde(fecha: string) {
  return Math.floor((Date.parse(hoyMx()) - Date.parse(fecha)) / 86_400_000);
}

/** '12 de diciembre de 2026' a partir de 'YYYY-MM-DD'. */
export function fechaLarga(fecha: string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${fecha}T00:00:00Z`));
}

/** '12 dic 2026' a partir de un instante. */
export function fechaCorta(d: Date) {
  return new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }).format(d);
}

/** '13 dic' a partir de un instante. */
export function fechaDiaMes(d: Date) {
  return new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", timeZone: TZ }).format(d);
}

/** 'sábado 19 de diciembre, 3:00 p.m.' */
export function fechaHora(d: Date) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: TZ,
  }).format(d);
}

/** Valor para <input type="datetime-local"> en hora de México. */
export function aInputLocal(d: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Interpreta un datetime-local como hora de México. */
export function deInputLocal(v: string) {
  return new Date(`${v}:00${TZ_OFFSET}`);
}
