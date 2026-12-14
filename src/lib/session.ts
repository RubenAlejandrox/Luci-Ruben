// Firma de la cookie de sesión. Sin dependencias de Node: lo usa también proxy.ts.
export const SESSION_COOKIE = "lr_sesion";
export const SESSION_DAYS = 180;

const enc = new TextEncoder();

function toBase64Url(buf: ArrayBuffer) {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toBase64Url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

export function safeEqual(a: string, b: string) {
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/** Token válido mientras no cambien APP_PASSWORD ni SESSION_SECRET. */
export async function expectedToken() {
  const secret = process.env.SESSION_SECRET;
  const password = process.env.APP_PASSWORD;
  if (!secret || !password) return null;
  return hmac(secret, `luci-ruben:v1:${password}`);
}

export async function isValidToken(token: string | undefined) {
  const expected = await expectedToken();
  return !!token && !!expected && safeEqual(token, expected);
}

export async function hashIp(ip: string) {
  return hmac(process.env.SESSION_SECRET ?? "", `ip:${ip}`);
}
