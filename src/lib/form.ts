/** Texto de un formulario, recortado y con límite de longitud. */
export function texto(fd: FormData, campo: string, max = 300) {
  return String(fd.get(campo) ?? "").trim().slice(0, max);
}

/** URL http(s) válida o null. */
export function urlValida(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** 'YYYY-MM-DD' válido o null. */
export function fechaValida(v: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null;
}
