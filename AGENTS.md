## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Build check:

```
pnpm run build
```

## Project Overview & Current Status

**Duelo Presidencial** is an Astro + Tailwind CSS v4 + GSAP editorial boxing-poster web app comparing Colombia's 12 presidential mandates (1982–present) using plain-language net results.

### Architecture & Key Files

- **Pages:**
  - `src/pages/index.astro`: Character Select (always-visible ring stage + 2x6 arcade portrait grid + GSAP lightning curtain transition).
  - `src/pages/duelo.astro`: Boxing ring duel view (curtain reveal, 6 animated rounds with clash & dizzy-stars loser animation, fixed bottom scoreboard, and winner-only Championship Poster verdict).
- **Standardized UI Components:**
  - `src/components/ui/PosterButton.astro`: Primary / secondary / disabled poster button & anchor.
  - `src/components/ui/TickerBar.astro`: Top scrolling ticker tape.
  - `src/components/ui/DuelCurtain.astro`: Interlocking lightning-seam split-screen curtain (`inset: 0`, transparent backdrop) shared between Home and `/duelo`.
  - `src/components/character-select/CornerSlot.astro`: Unified Blue/Red corner slot with fixed heights to prevent layout shift.
  - `src/components/character-select/MandateCard.astro`: Full-bleed portrait card (desaturated by default, full color on hover/selection).
  - `src/components/duel/DuelArena.astro` & `FighterColumn.astro`: Ring posts, ropes, canvas mat, facing bars, clash burst, dizzy stars, and Championship Poster verdict.
- **Animations (`GSAP`):**
  - `src/lib/animations.ts`: Central GSAP timelines (`playCurtainClose`, `playCurtainOpen`, `animateBars`, `animateRoundClash`, `animateVerdictEntrance`). Always respect `prefers-reduced-motion: reduce`.
  - Avoid CSS `transition: transform` on GSAP-animated elements.
- **Design Tokens (`src/styles/global.css`):**
  - Palette: `--paper` (`#ffd23f`), `--cream` (`#fff6d6`), `--ink` (`#0a2a6b`), `--red` (`#e4262c`), `--red-ink` (`#b0181e`, accessible small/medium text), `--blue` (`#1f4fd8`), `--gr` (`#4b5875`), `--warn-bg` (`#ffe1b5`).
  - Unified tilt token: `--tilt: -2deg` (use `var(--tilt)` for every tilted element; never hardcode different angles).
  - Reusable classes: `.poster-title`, `.poster-title-shadow`, `.poster-subtitle`, `.poster-kicker`, `.poster-box`, `.poster-box-sm`, `.poster-dashed`, `.poster-pill`, `.poster-badge`, `.poster-btn*`.
- **Data (`src/data/`):**
  - `src/data/mandates.ts`: 12 mandates with dates, party, `portraitSrc`, `avatarSrc`, and optional `winAvatarSrc`.
  - `src/data/duel.ts`: Currently uses **demo data** (`IS_DEMO_DATA = true`) for 6 indicators + plain-language context blurbs (`DEMO_CONTEXT`). Replace with audited official sources (DANE, BanRep, MinHacienda, MinTrabajo, CREG, MinDefensa/Medicina Legal) before publishing and flip `IS_DEMO_DATA` to `false`.
- **Visual Assets (`public/`):**
  - `public/portraits/`: Card bust portraits.
  - `public/avatars/`: Transparent arms-crossed ring avatars.
  - `public/wins-avatars/`: Transparent victory avatars (fist raised + presidential sash; currently populated for `uribe.png` and `petro.png`).

## Project Skills

- `github-repo-guardian` (`.agents/skills/github-repo-guardian/SKILL.md`): Pre-change repository security audit, Conventional Commits, branch isolation, and GitHub PR/workflow hygiene.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
