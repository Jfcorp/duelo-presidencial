# Duelo Presidencial

Aplicación web editorial en **Astro 7 + Tailwind CSS v4 + GSAP** que enfrenta los 12 mandatos presidenciales de Colombia (1982–presente) como un cartel de boxeo de barrio, traduciendo los resultados de cada gobierno a lenguaje sencillo para que cualquier ciudadano entienda qué pasó y por qué.

> **Estado actual de datos:** la vista `/duelo` opera temporalmente con cifras y resúmenes de demostración (`IS_DEMO_DATA = true` en `src/data/duel.ts`). Antes de publicar, deben reemplazarse por series auditadas de DANE, BanRep, MinHacienda, MinTrabajo, CREG y MinDefensa/Medicina Legal.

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
| `pnpm run build` | Genera la compilación estática y valida tipos/componentes. |
| `pnpm preview` | Previsualiza localmente la salida de `./dist/`. |
| `pnpm astro check` | Ejecuta validación de tipos en archivos `.astro` y `.ts`. |

## Arquitectura y mapa de archivos

| Área | Ruta | Responsabilidad |
|---|---|---|
| Selector de personajes | `src/pages/index.astro` | Ring siempre visible (Esquina Azul / Roja), grilla arcade `2×6` y disparo de cortina. |
| Vista de duelo | `src/pages/duelo.astro` | Ring de boxeo con 6 rounds animados, marcador fijo inferior y cartel de campeón. |
| Componentes UI | `src/components/ui/` | `PosterButton.astro`, `TickerBar.astro` y `DuelCurtain.astro` (cortina compartida). |
| Componentes del selector | `src/components/character-select/` | `CharacterSelect.astro`, `CornerSlot.astro`, `MandateCard.astro`. |
| Componentes del ring | `src/components/duel/` | `DuelArena.astro` y `FighterColumn.astro` (cuerdas, postes, lona, estrellitas, veredicto). |
| Animaciones | `src/lib/animations.ts` | Timelines GSAP para cortina, barras, choque de rounds y entrada del veredicto. |
| Sistema visual | `src/styles/global.css` | Tokens de paleta, inclinación unificada `--tilt: -4deg` y clases `.poster-*`. |
| Datos | `src/data/mandates.ts`, `src/data/duel.ts` | Catálogo de 12 mandatos, motor de rounds, formateo en lenguaje claro y contexto. |
| Assets | `public/portraits/`, `public/avatars/`, `public/wins-avatars/` | Retratos de grilla, avatares de brazos cruzados y avatares de victoria. |

## Reglas clave de diseño y código

| Tema | Regla |
|---|---|
| Paleta editorial | `--paper` `#FFD23F`, `--cream` `#FFF6D6`, `--ink` `#0A2A6B`, `--red` `#E4262C`, `--blue` `#1F4FD8`, `--gr` `#6B7A99`. |
| Inclinación única | Todo elemento inclinado usa `var(--tilt)` (`-4deg`); no definir ángulos distintos por componente. |
| Animaciones GSAP | Toda animación de movimiento vive en `src/lib/animations.ts`, respeta `prefers-reduced-motion: reduce` y evita `transition: transform` en CSS sobre nodos animados por GSAP. |
| Estabilidad visual | El ring del selector tiene alturas fijas y no cambia en hover, evitando saltos de layout. |

## Checklist de estado

- [x] Selector de 12 mandatos con tarjetas full-bleed (desaturadas por defecto, a color en hover/selección).
- [x] Cortina de transición GSAP en zig-zag con fondo transparente entre `/` y `/duelo`.
- [x] Ring de boxeo con 6 rounds, barras enfrentadas, choque, perdedor viendo estrellitas y marcador fijo.
- [x] Veredicto estilo cartel de campeón enfocado únicamente en el ganador y sus frentes ganados.
- [ ] Cargar series oficiales verificadas con fuente y fecha de corte, y pasar `IS_DEMO_DATA` a `false`.
- [ ] Unificar los 3 sets de ilustraciones (retratos, avatares y ganadores) en formato WebP transparente con escala uniforme.

## Siguientes pasos

- Revisa las especificaciones visuales completas en [DESIGN.md](./DESIGN.md).
- Consulta las convenciones operativas y el flujo de desarrollo en [AGENTS.md](./AGENTS.md).
