export type Reproductor = { tipo: "youtube" | "spotify"; src: string; alto: number };

/** Convierte un enlace de YouTube o Spotify en su reproductor embebido. */
export function reproductor(url: string): Reproductor | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, "");

  if (host === "youtu.be" || host === "youtube.com") {
    const id = host === "youtu.be"
      ? u.pathname.slice(1)
      : u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
    if (id && /^[\w-]{6,20}$/.test(id)) return { tipo: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}`, alto: 0 };
  }

  if (host === "open.spotify.com") {
    const m = u.pathname.match(/^\/(?:intl-[\w-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    if (m) return { tipo: "spotify", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, alto: m[1] === "track" ? 152 : 352 };
  }
  return null;
}
