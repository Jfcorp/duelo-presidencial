# Plan de Implementación — Duelo Presidencial (Etapa 1)

## Descripción del Objetivo

Construir la **Etapa 1** de **Duelo Presidencial** en Astro 7 + Tailwind CSS v4:

1. **Sistema visual editorial ("cartel de boxeo de barrio")** fiel a [DESIGN.md](file:///C:/Dev/duelo-presidencial/DESIGN.md) (paleta amarillo/tinta azul/rojo/crema, bordes duros de `3px`, sombras sin difuminado, sin `border-radius`, fuentes `Alfa Slab One` y `Barlow Condensed`, foco accesible y soporte para `prefers-reduced-motion`).
2. **Arquitectura de dominio y datos oficiales** para los **12 mandatos presidenciales cuatrienales de Colombia (1982–presente)**, desde **Belisario Betancur Cuartas (1982–1986)** hasta **Abelardo de la Espriella (2026–presente)**, con tipado estricto para:
   - Fecha exacta de posesión y fecha exacta de corte de entrega (o último dato oficial disponible para el gobierno en curso).
   - Regla determinista de **variación neta estricta** (`entregó - recibió`, o variación porcentual para niveles de precio como el dólar) con dirección de victoria (`lower-is-better` / `higher-is-better`).
   - Trazabilidad obligatoria de fuentes oficiales (DANE, Banco de la República, MinHacienda, Policía Nacional / MinDefensa / Medicina Legal).
3. **Sección principal interactiva: Character Select**, fiel al layout de [Diseno-pagina.jpg](file:///C:/Dev/duelo-presidencial/Diseno-pagina.jpg), con siluetas estilizadas en SVG enfrentadas (Esquina Azul vs. Esquina Roja), grilla arcade de 12 mandatos, previsualización al pasar el cursor/foco, soporte completo de teclado y transición real a la ruta `/duelo` preparada para conectar la Etapa 2.

---

## Revisión Requerida por el Usuario

> [!WARNING]
> **Estado actual de `node_modules`:** Al inspeccionar el entorno local, el binario `astro` falló con `ERR_MODULE_NOT_FOUND` (paquete `mri` faltante) y `pnpm` abortó su verificación automática sin TTY. Como primer paso de ejecución será necesario regenerar dependencias limpiamente (`$env:CI="true"; pnpm install`).

> [!IMPORTANT]
> **Grilla de 12 mandatos (`2 × 6`) vs. wireframe (`2 × 8`):** El mockup [Diseno-pagina.jpg](file:///C:/Dev/duelo-presidencial/Diseno-pagina.jpg) muestra 16 casillas como boceto general. Al modelar los **12 mandatos cuatrienales exactos** (separando Uribe I/II y Santos I/II e incluyendo De la Espriella 2026–presente), la grilla se renderizará como **2 filas × 6 columnas en escritorio**, **3 × 4 en tablet** y **2 × 6 / 3 × 4 en móvil**, evitando casillas vacías muertas.

> [!IMPORTANT]
> **Ancho del Character Select vs. columna de `720px`:** [DESIGN.md](file:///C:/Dev/duelo-presidencial/DESIGN.md) define una columna móvil de `720px` para la lectura vertical de rondas, mientras que [Diseno-pagina.jpg](file:///C:/Dev/duelo-presidencial/Diseno-pagina.jpg) plantea un escenario panorámico con siluetas enfrentadas sobre la grilla. Se usará un contenedor amplio (`max-w-[1040px]`) exclusivamente en el Character Select para respetar el mockup en escritorio, manteniendo la columna focalizada de `720px` en la ruta `/duelo` y en pantallas móviles.

> [!CAUTION]
> **Criterio de rigor de datos (cero cifras inventadas):** En esta Etapa 1 se construirá el esquema estricto, el catálogo completo de los 12 mandatos con sus fechas constitucionales exactas y el validador automático de integridad, pero **no se cargarán cifras macroeconómicas estimadas ni inventadas**. Cada serie oficial se inicializará con estado explícito (`unavailable` / pendiente de carga oficial verificada) para poblarla con fuentes primarias auditables (DANE, BanRep, MinHacienda, MinDefensa) antes de habilitar el marcador de la Etapa 2.

---

## Arquitectura Propuesta

Se aplica una separación clara por capas (Screaming Architecture) para aislar las reglas del duelo y la máquina de selección del framework visual:

```mermaid
flowchart TD
    A["src/data/mandates.ts (12 mandatos + fechas + indicadores)"] --> B["src/domain/duel/ (tipos, motor de variacion neta, validador)"]
    B --> C["src/pages/index.astro (Character Select)"]
    B --> D["src/pages/duelo.astro (Destino Etapa 1 -> base Etapa 2)"]
    E["src/domain/character-select/selectionMachine.ts (maquina pura)"] --> F["src/components/character-select/CharacterSelect.astro"]
    F --> C
    G["src/components/character-select/PresidentSilhouette.astro (SVGs)"] --> F
    H["src/components/ui/TickerBar.astro"] --> C
    H --> D
```

### Flujo de estados del Character Select

```mermaid
stateDiagram-v2
    [*] --> EsperandoAzul: blue=null, red=null, activeSlot=blue
    EsperandoAzul --> EsperandoRojo: Seleccionar mandato A
    EsperandoRojo --> ListoParaDuelo: Seleccionar mandato B (B != A)
    EsperandoRojo --> EsperandoAzul: Deseleccionar mandato A
    ListoParaDuelo --> EsperandoAzul: Click en Esquina Azul o deseleccionar A
    ListoParaDuelo --> EsperandoRojo: Click en Esquina Roja o deseleccionar B
    ListoParaDuelo --> NavegarADuelo: Click en "Comenzar Duelo"
```

---

## Cambios Propuestos

### 1. Entorno, Layout y Sistema Visual (`DESIGN.md`)

Alinear la base del proyecto con los tokens exactos de [DESIGN.md](file:///C:/Dev/duelo-presidencial/DESIGN.md) y cargar las tipografías oficiales.

#### [MODIFY] [Layout.astro](file:///C:/Dev/duelo-presidencial/src/layouts/Layout.astro)

- Cambiar `<html lang="en">` a `<html lang="es-CO">`.
- Importar `../styles/global.css`.
- Incluir `<link rel="preconnect">` y carga de Google Fonts para `Alfa Slab One` (`400`) y `Barlow Condensed` (`500;700;800`).
- Aceptar props `title` y `description` con valores por defecto claros en español neutro (`Duelo Presidencial — ¿A quién le rindió más tu plata?`).

#### [MODIFY] [global.css](file:///C:/Dev/duelo-presidencial/src/styles/global.css)

- Registrar `@theme` de Tailwind v4 con las fuentes `--font-display: "Alfa Slab One", Georgia, serif` y `--font-sans: "Barlow Condensed", "Arial Narrow", system-ui, sans-serif`, junto con los colores de token (`--color-paper`, `--color-cream`, `--color-ink`, `--color-red`, `--color-blue`, `--color-gr`).
- Agregar utilidades y clases de cartel fieles a [DESIGN.md](file:///C:/Dev/duelo-presidencial/DESIGN.md):
  - `.poster-title-shadow` (`text-shadow: 4px 4px 0 var(--red)` + leve inclinación de cartel).
  - `.poster-dashed` (bloque `.ret` de borde discontinuo `3px dashed var(--ink)`).
  - Animación `.ticker-track` (`28s linear infinite`) desactivada bajo `@media (prefers-reduced-motion: reduce)`.
  - Regla global accesible `:focus-visible { outline: 3px solid var(--red); outline-offset: 2px; }`.

#### [DELETE] [Welcome.astro](file:///C:/Dev/duelo-presidencial/src/components/Welcome.astro)

- Eliminar el componente starter de Astro una vez reemplazado en `index.astro`.

---

### 2. Dominio Macroeconómico y Catálogo de Mandatos

Capa pura en TypeScript sin dependencias de Astro ni del DOM, lista para pruebas unitarias directas con `node --test`.

#### [NEW] [types.ts](file:///C:/Dev/duelo-presidencial/src/domain/duel/types.ts)

Definición de contratos estrictos:

- `MandateSlug`: unión literal de los 12 mandatos (`betancur-1982` hasta `espriella-2026`).
- `IndicatorId`: catálogo inicial de indicadores fáciles de entender y alto impacto ciudadano:
  - `inflacion` (Inflación anual IPC, `lower-is-better`, `pp`)
  - `desempleo` (Tasa de desempleo, `lower-is-better`, `pp`)
  - `seguridad` (Tasa de homicidios por 100 mil hab., `lower-is-better`, `pts`)
  - `pib` (Crecimiento del PIB, `higher-is-better`, `pp`)
  - `dolar` (Precio del Dólar TRM / tasa oficial, `lower-is-better`, `%`)
  - `deuda` (Deuda Pública % PIB, `lower-is-better`, `pp`)
- `OfficialSource`: exige `institution`, `dataset`, `url`, `frequency` y `methodologyNote` opcional (para documentar empalmes históricos como ENH→GEIH o tasa oficial→TRM de nov 1991).
- `MetricReading`: exige `value: number | null`, `cutoffDate: string` (ISO `YYYY-MM-DD`) y `cutoffLabel: string`.
- `IndicatorRecord`: almacena `received`, `delivered`, `delta`, `deltaUnit`, `status` (`verified | provisional | methodology-break | unavailable`) y `source`.
- `PresidentialMandate`: identidad completa del mandato, fechas constitucionales (`inaugurationDate`, `handoverDate`), bandera `isIncumbent`, variante de silueta SVG y mapa de `indicators`.

#### [NEW] [scoring.ts](file:///C:/Dev/duelo-presidencial/src/domain/duel/scoring.ts)

Motor puro de variación neta estricta (preparado desde Etapa 1 y validado con tests):

- `computeNetDelta(received, delivered, mode)`: calcula `delivered - received` para tasas/puntos porcentuales (`absolute`) o `((delivered - received) / received) * 100` para niveles de precio (`relative-percent`).
- `evaluateIndicatorRound(indicatorDef, blueRecord, redRecord)`:
  - Determina ganador (`'blue' | 'red' | 'tie' | 'incomplete'`) comparando exclusivamente el `delta` según `direction`.
  - Si alguno de los dos mandatos tiene `status === 'unavailable'` o `delta === null`, retorna `'incomplete'` sin inventar puntos.
- `computeDuelScore(rounds, weights)`: aplica los pesos de [DESIGN.md](file:///C:/Dev/duelo-presidencial/DESIGN.md) (`poco = 0`, `normal = 1`, `mucho = 3`) y calcula puntaje azul, puntaje rojo y estado del marcador.

#### [NEW] [validateDataset.ts](file:///C:/Dev/duelo-presidencial/src/domain/duel/validateDataset.ts)

Validador de integridad del dataset:

- Verifica exactamente 12 mandatos ordenados cronológicamente (1982–presente), slugs únicos y fechas ISO válidas (`YYYY-MM-DD`).
- Comprueba que solo `espriella-2026` tenga `isIncumbent: true` y `handoverDate: null`.
- Valida que cualquier indicador marcado como `verified` o `provisional` tenga `received.value !== null`, `delivered.value !== null`, `url` oficial válida y un `delta` consistente con `computeNetDelta`.

#### [NEW] [indicators.ts](file:///C:/Dev/duelo-presidencial/src/data/indicators.ts)

Definición canónica de los 6 indicadores ciudadanos con copy ultra-conciso: título corto, ayuda visual (`menos es mejor` / `más es mejor`), unidad, modo de variación y entidad oficial esperada.

#### [NEW] [mandates.ts](file:///C:/Dev/duelo-presidencial/src/data/mandates.ts)

Catálogo de los **12 mandatos cuatrienales** con fechas exactas de posesión (`07-08`) y entrega:

1. `betancur-1982` — Belisario Betancur (1982–1986)
2. `barco-1986` — Virgilio Barco (1986–1990)
3. `gaviria-1990` — César Gaviria (1990–1994)
4. `samper-1994` — Ernesto Samper (1994–1998)
5. `pastrana-1998` — Andrés Pastrana (1998–2002)
6. `uribe-2002` — Álvaro Uribe I (2002–2006)
7. `uribe-2006` — Álvaro Uribe II (2006–2010)
8. `santos-2010` — Juan Manuel Santos I (2010–2014)
9. `santos-2014` — Juan Manuel Santos II (2014–2018)
10. `duque-2018` — Iván Duque (2018–2022)
11. `petro-2022` — Gustavo Petro (2022–2026)
12. `espriella-2026` — Abelardo de la Espriella (2026–presente, `isIncumbent: true`)

---

### 3. Máquina de Selección y Componentes del Character Select

#### [NEW] [selectionMachine.ts](file:///C:/Dev/duelo-presidencial/src/domain/character-select/selectionMachine.ts)

Controlador puro (testeable en Node sin DOM) que gobierna toda la lógica arcade:

- Estado: `{ blue: MandateSlug | null; red: MandateSlug | null; activeSlot: 'blue' | 'red'; preview: MandateSlug | null }`.
- Acciones:
  - `selectMandate(state, slug)`: asigna al `activeSlot`, evita duplicar el mismo mandato en ambas esquinas (hacer clic en un mandato ya elegido lo libera y devuelve el foco a esa esquina) y avanza automáticamente de `blue` → `red`.
  - `setActiveSlot(state, slot)`: permite tocar cualquiera de las dos esquinas para cambiar su contendiente.
  - `setPreview(state, slug | null)`: actualiza la previsualización al hacer hover o foco por teclado sin sobrescribir la selección fijada de la otra esquina.
  - `pickRandomMatchup(mandates, rng?)`: elige dos mandatos distintos al azar para el botón rápido `"Duelo al azar"`.
  - `canStartDuel(state)` y `buildDuelUrl(state)`: habilita el CTA únicamente cuando `blue && red && blue !== red`, generando `/duelo?azul=<blue>&rojo=<red>`.

#### [NEW] [TickerBar.astro](file:///C:/Dev/duelo-presidencial/src/components/ui/TickerBar.astro)

Cinta superior continua a todo ancho (`bg-[var(--ink)] text-[var(--paper)]`, `Barlow Condensed` 800, `15px`, tracking `0.06em`) replicando la banda azul superior de [Diseno-pagina.jpg](file:///C:/Dev/duelo-presidencial/Diseno-pagina.jpg) y la sección 10 de [DESIGN.md](file:///C:/Dev/duelo-presidencial/DESIGN.md).

#### [NEW] [PresidentSilhouette.astro](file:///C:/Dev/duelo-presidencial/src/components/character-select/PresidentSilhouette.astro)

Componente SVG parametrizable con siluetas estilizadas de busto/hombros inspiradas en el mockup (con ligeras variaciones sutiles o silueta base limpia y soporte para invertir horizontalmente en la esquina roja). Diseñado con prop `portraitSrc?: string` para que al sumar retratos finales en el futuro solo haya que asignar la ruta de imagen sin tocar el layout.

#### [NEW] [CharacterSelect.astro](file:///C:/Dev/duelo-presidencial/src/components/character-select/CharacterSelect.astro)

Implementación principal fiel a [Diseno-pagina.jpg](file:///C:/Dev/duelo-presidencial/Diseno-pagina.jpg):

- **Encabezado de cartel:** Título `Duelo Presidencial` (`Alfa Slab One`, tinta azul + sombra roja desplazada) y lema `¿A quién le rindió más tu plata?`.
- **Escenario Face-Off (sobre el borde superior de la grilla):**
  - **Esquina Azul (izquierda):** Silueta grande mirando a la derecha + bloque de datos (`Nombre`, `Periodo`, etiqueta `ESQUINA AZUL`, indicador `EN CURSO` si aplica). Al hacer hover/foco sobre una casilla mientras la esquina está activa, se previsualiza instantáneamente.
  - **Centro:** Botón principal **`Comenzar Duelo`** (estado deshabilitado con indicación clara en 1 línea cuando falta rival; estado activo de alto contraste con sombra roja cuando ambos están elegidos) + acción secundaria discreta **`Duelo al azar`**.
  - **Esquina Roja (derecha):** Silueta grande espejada mirando a la izquierda + bloque de datos (`Nombre`, `Periodo`, etiqueta `ESQUINA ROJA`).
- **Grilla de selección de 12 mandatos (`2 × 6` en desktop):**
  - Contenedor rectangular duro (`border-[3px] border-[var(--ink)]`, `shadow-[6px_6px_0_var(--ink)]`, `rounded-none`).
  - Cada casilla es un `<button>` con silueta compacta, apellido/título corto, años (`1982–1986`, `2002–2006`, etc.), insignia de esquina (`AZUL` / `ROJA`) al estar seleccionada y distintivo `EN CURSO` en De la Espriella.
  - Navegación por teclado (flechas direccionales en la grilla, `Enter`/`Space` selecciona, `Escape` limpia la última esquina) y atributos `aria-pressed` / `aria-live="polite"` para lectores de pantalla.
- **Script cliente en TypeScript:** Conecta el DOM directamente a `selectionMachine.ts` (cero librerías extra de UI, bundle mínimo).

---

### 4. Páginas y Enlace a la Etapa 2

#### [MODIFY] [index.astro](file:///C:/Dev/duelo-presidencial/src/pages/index.astro)

Renderiza `Layout` + `TickerBar` + `CharacterSelect` alimentado con el catálogo oficial de `src/data/mandates.ts`.

#### [NEW] [duelo.astro](file:///C:/Dev/duelo-presidencial/src/pages/duelo.astro)

Página destino del botón `"Comenzar Duelo"` (`/duelo?azul=...&rojo=...`) que valida los parámetros en cliente (compatible con salida estática de Astro):

- Muestra las dos cards de esquina (`.poster-corner` azul y roja de [DESIGN.md](file:///C:/Dev/duelo-presidencial/DESIGN.md)) con nombre, periodo, fecha exacta de posesión y fecha de entrega de cada mandato.
- Lista de forma compacta los 6 indicadores configurados para el duelo (`Inflación`, `Desempleo`, `Seguridad`, `PIB`, `Dólar`, `Deuda`) señalando el bloque de **Etapa 2 (Las Rondas y Marcador)** con estilo `.poster-dashed`.
- Enlace `"← Cambiar contendientes"` de regreso a `/`.

---

### 5. Pruebas Automatizadas (Lógica de Dominio y Estado)

Aprovechando Node `>=22.23.4` (soporte nativo de `node --test` con TypeScript), añadiremos pruebas unitarias rápidas sin inflar dependencias:

#### [NEW] [scoring.test.ts](file:///C:/Dev/duelo-presidencial/src/domain/duel/scoring.test.ts)

- Verifica `computeNetDelta` en modo absoluto (`pp`/`pts`) y relativo (`%`).
- Verifica ganadores en `lower-is-better` y `higher-is-better`, empates exactos y casos `incomplete` cuando falta serie oficial.
- Verifica cálculo ponderado de `computeDuelScore` con pesos `poco=0`, `normal=1`, `mucho=3`.

#### [NEW] [dataset.test.ts](file:///C:/Dev/duelo-presidencial/src/domain/duel/dataset.test.ts)

- Ejecuta `validateDataset(MANDATES)` sobre el catálogo real: garantiza exactamente 12 mandatos, orden cronológico 1982–2026, fechas ISO válidas, unicidad de slugs y consistencia de `isIncumbent`.

#### [NEW] [selectionMachine.test.ts](file:///C:/Dev/duelo-presidencial/src/domain/character-select/selectionMachine.test.ts)

- Verifica flujo completo `blue -> red -> ready`, bloqueo de auto-duelo (`blue === red`), deselección y reasignación de esquina, previsualización sin mutar selección fija, `pickRandomMatchup` y generación de URL `/duelo?azul=...&rojo=...`.

#### [MODIFY] [package.json](file:///C:/Dev/duelo-presidencial/package.json)

- Añadir script `"test": "node --test src/**/*.test.ts"` y `"check": "astro check"`.

---

## Plan de Verificación

### Pruebas Automatizadas

1. Reparar dependencias: `$env:CI="true"; pnpm install`
2. Pruebas unitarias de dominio, dataset y máquina de selección:
   ```powershell
   pnpm test
   ```
3. Verificación de tipos y compilación de producción de Astro:
   ```powershell
   pnpm astro check
   pnpm build
   ```

### Verificación Manual (con `astro dev --background`)

1. Levantar el servidor local (`pnpm astro dev --background`) y verificar en navegador:
   - **Fidelidad visual:** Fondo amarillo punteado (`#FFD23F` + `#E9B800`), cinta azul animada superior, título `Duelo Presidencial` en `Alfa Slab One` con sombra roja, siluetas enfrentadas sobre la grilla `2 × 6` sin bordes redondeados y sombras duras `#0A2A6B`.
   - **Interacción Character Select:** Hover previsualiza en la esquina activa; clic fija Esquina Azul, segundo clic fija Esquina Roja; botón `Comenzar Duelo` pasa a estado activo y navega a `/duelo?azul=...&rojo=...`; clic en `Duelo al azar` asigna dos rivales distintos.
   - **Accesibilidad:** Navegación completa solo con teclado (`Tab` / flechas / `Enter` / `Escape`) con foco visible `3px solid #E4262C`; comprobar que `prefers-reduced-motion: reduce` detiene la animación de la cinta superior.
   - **Responsive:** Probar escritorio (`1280px`), tablet (`768px`) y móvil (`375px`) sin desbordamiento horizontal.
   - **Mandato en curso:** Verificar que **Abelardo de la Espriella (2026–presente)** muestre claramente su etiqueta `EN CURSO`.
