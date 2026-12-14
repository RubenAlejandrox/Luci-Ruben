# Luci & Rubén

Nuestro rincón: carta, cuenta regresiva, planes, fotos, canciones, cartas «ábreme cuando…», frasco de razones y cupones.

**Stack:** Next.js 16 · TypeScript · Tailwind CSS 4 · Neon (Postgres) · Drizzle ORM · Vercel Blob · Vercel Hobby.

## Publicarla (unos 20 minutos)

### 1. Base de datos en Neon
1. Crea una cuenta en [neon.com](https://neon.com) y un proyecto nuevo (región: la más cercana a México, p. ej. `us-east`).
2. En **Connect**, copia la cadena de conexión **pooled** (la que tiene `-pooler` en el host).

### 2. Probar en tu compu
```bash
npm install
cp .env.example .env.local     # y llena DATABASE_URL, APP_PASSWORD y SESSION_SECRET
npm run db:setup               # crea las tablas y carga la carta, los cupones y planes de ejemplo
npm run dev                    # abre http://localhost:3000
```
`SESSION_SECRET` se genera con:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
`db:setup` se puede correr las veces que quieras: solo agrega lo que falta.

### 3. Subir a GitHub (repositorio **privado**)
```bash
git init
git add .
git commit -m "Luci & Rubén"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/luci-ruben.git
git push -u origin main
```
`.env.local` no se sube: está en `.gitignore`.

### 4. Desplegar en Vercel
1. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repositorio.
2. En **Environment Variables** agrega `DATABASE_URL`, `APP_PASSWORD` y `SESSION_SECRET` (los mismos de tu `.env.local`).
3. **Deploy**.
4. Para las fotos: en el proyecto, **Storage → Create → Blob** y conéctalo al proyecto. Vercel agrega `BLOB_READ_WRITE_TOKEN` solo. Después haz **Redeploy**.

### 5. Antes de compartir el enlace
Entra a **Ajustes** (abajo a la derecha) y llena:
- fecha en que empezaron y fecha del próximo reencuentro,
- las tres cartas «ábreme cuando…»,
- razones para el frasco (una por renglón; con unas 20 no se repiten seguido),
- y borra o cambia los planes de ejemplo.

## Cómo funciona

| Sección | Ruta | Notas |
|---|---|---|
| Entrar | `/entrar` | Clave compartida; se recuerda 180 días en ese dispositivo. 5 intentos fallidos bloquean 15 min. |
| Inicio | `/` | Cuenta regresiva, días juntos, contadores y frasco de razones. |
| Carta | `/carta` | Sobre que se abre la primera vez. El texto vive en `src/content/carta.mjs`. |
| Planes | `/planes` | Rubén, Luci, Pendientes, Videos y Fotos. En Videos y Fotos el enlace es obligatorio. |
| Fotos | `/fotos` | Se comprimen en el celular (1600 px, JPEG) antes de subirse. |
| Canciones | `/canciones` | Enlace de YouTube o Spotify; se reproduce dentro de la página. |
| Ábreme cuando… | `/cartas` | Se marca la fecha en que se abrió cada una. |
| Cupones | `/cupones` | Cada uno se canjea una sola vez (se puede reactivar en Ajustes). |
| Ajustes | `/ajustes` | Edición de fechas, cartas, razones y cupones. Cerrar sesión. |

**Cambiar la clave:** cambia `APP_PASSWORD` en Vercel y redeploy. Todas las sesiones abiertas se cierran solas.

## Bueno saber
- **Neon se duerme** tras 5 minutos sin uso; la primera carga después tarda uno o dos segundos más. No se pausa ni pierde datos.
- **Fotos:** se guardan en Vercel Blob con nombres aleatorios imposibles de adivinar, pero quien tenga el enlace directo de una foto puede verla. El plan gratis incluye 1 GB.
- **Respaldo:** en Neon, **Branches → Create branch** guarda una copia del momento.
- Vercel Hobby es solo para uso personal, no comercial.

## Estructura
```
db/schema.sql            Esquema de la base (lo aplica db:setup)
scripts/setup-db.mjs     Crea tablas y carga el contenido inicial
src/proxy.ts             Pide la clave en todo el sitio
src/content/carta.mjs    Carta principal (texto exacto)
src/db/                  Esquema Drizzle y conexión a Neon
src/lib/                 Sesión, fechas (hora de México), formularios, reproductores
src/app/entrar/          Pantalla de la clave
src/app/(app)/           Todas las secciones
public/corazones.svg     Patrón de corazones del fondo
```
