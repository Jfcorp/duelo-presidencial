# Duelo Presidencial

Aplicación web editorial en **Astro 7 + Tailwind CSS v4 + GSAP** que enfrenta los 12 mandatos presidenciales de Colombia (1982–presente) como un cartel de boxeo de barrio, traduciendo los resultados de cada gobierno a lenguaje sencillo para que cualquier ciudadano entienda qué pasó y por qué.

> **Estado actual de datos:** el proyecto opera con series oficiales verificadas (`IS_DEMO_DATA = false` en `src/data/duel.ts`) trazadas a DANE, BanRep, MinHacienda, MinTrabajo, CREG, DNP, MinEducación, MinCIT y Medicina Legal/Policía Nacional.

## Ruta rápida

Requisitos: **Node.js >= 22.23.4** y **pnpm**.

1. Instalar dependencias:
   ```bash
   pnpm install
   ```
2. Levantar el servidor local en `http://localhost:4321`:
   ```bash
   pnpm dev
   ```
3. Verificar build de producción en `./dist/`:
   ```bash
   pnpm run build
   ```

## Comandos principales

| Comando | Uso |
|---|---|
| `pnpm dev` | Inicia el servidor de desarrollo en `localhost:4321`. |
| `pnpm test` | Ejecuta los 33 tests unitarios de integridad de datos y motor de cálculo. |
| `pnpm run check` | Ejecuta validación de tipos en archivos `.astro` y `.ts` (`astro check`). |
| `pnpm run build` | Genera la compilación estática en `./dist/` (incluye OG PNGs y sitemap). |
| `pnpm preview` | Previsualiza localmente la salida de `./dist/`. |

## Arquitectura y mapa de archivos

| Área | Ruta | Responsabilidad |
|---|---|---|
| Selector de personajes | `src/pages/index.astro` | Ring siempre visible (Esquina Azul / Roja), grilla arcade y disparo de cortina. |
| Vista de duelo | `src/pages/duelo/[azul]/[rojo].astro` + `src/pages/duelo.astro` | Ring de boxeo con 6 rounds animados, marcador fijo, veredicto y tarjeta compartible. |
| Tu bolsillo | `src/pages/bolsillo.astro` | Calculadora de poder adquisitivo comparada contra tu salario actual. |
| Ranking | `src/pages/ranking.astro` | Tabla comparativa de los 12 mandatos por indicador. |
| Ficha de gobierno | `src/pages/ficha.astro` | Evolución año a año (años 1 a 4) y choques globales externos. |
| Metodología y fuentes | `src/pages/datos.astro` | Etiquetas de estado, empalmes estadísticos y directorio oficial de fuentes. |
| Imágenes OG | `src/pages/og/` + `src/lib/ogImage.ts` | Tarjetas Open Graph estáticas (`1200×630`) generadas en build con `sharp`. |
| Animaciones | `src/lib/animations.ts` | Timelines GSAP para cortina, barras, choque de rounds y entrada del veredicto. |
| Sistema visual | `src/styles/global.css` | Tokens de paleta, inclinación unificada `--tilt: -2deg` y clases `.poster-*`. |
| Datos | `src/data/` (`mandates.ts`, `indicators.ts`, `duel.ts`, `pocket.ts`, `series.ts`) | Catálogo de 12 mandatos, 14 indicadores, motor de rounds, series anuales y bolsillo. |
| Assets | `public/portraits/`, `public/avatars/` | Retratos de grilla y avatares transparentes de ring. |

## Reglas clave de diseño y código

| Tema | Regla |
|---|---|
| Paleta editorial | `--paper` `#FFD23F`, `--cream` `#FFF6D6`, `--ink` `#0A2A6B`, `--red` `#E4262C`, `--red-ink` `#B0181E`, `--blue` `#1F4FD8`, `--gr` `#4B5875`. |
| Inclinación única | Todo elemento inclinado usa `var(--tilt)` (`-2deg`); no definir ángulos distintos por componente. |
| Animaciones GSAP | Toda animación de movimiento vive en `src/lib/animations.ts`, respeta `prefers-reduced-motion: reduce` y evita `transition: transform` en CSS sobre nodos animados por GSAP. |
| Estabilidad visual | El ring del selector tiene alturas fijas y no cambia en hover, evitando saltos de layout. |

## Checklist de estado

- [x] Selector de 12 mandatos con tarjetas full-bleed (desaturadas por defecto, a color en hover/selección).
- [x] Cortina de transición GSAP en zig-zag con fondo transparente entre `/` y `/duelo`.
- [x] Ring de boxeo con 6 rounds, barras enfrentadas, choque, perdedor viendo estrellitas y marcador fijo.
- [x] Veredicto estilo cartel de campeón enfocado únicamente en el ganador y sus frentes ganados.
- [x] Cargar series oficiales verificadas con fuente y fecha de corte (`IS_DEMO_DATA = false`).
- [x] Pre-renderizado estático de las 132 combinaciones `/duelo/[azul]/[rojo]/`, tarjetas OG, `sitemap-index.xml`, `robots.txt` y `vercel.json`.

## Variables de entorno opcionales (Vercel)

- `PUBLIC_SITE_URL`: URL pública del despliegue (por defecto `https://duelopresidencial.co`; útil para apuntar a `https://tu-app.vercel.app` durante pruebas).
- `PUBLIC_REPORT_EMAIL` / `PUBLIC_REPORT_ISSUE_URL`: destino para los enlaces de «Reportar un error» (si no se definen, redirigen a `/datos/#reportar-error`).

## Siguientes pasos

- Revisa las especificaciones visuales completas en [DESIGN.md](./DESIGN.md).
- Consulta las convenciones operativas y el flujo de desarrollo en [AGENTS.md](./AGENTS.md).
