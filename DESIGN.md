# Diseño visual — "El Duelo"

Documento de referencia para la página **El Duelo · Culpa de Petro (prototipo v2)**. Describe el diseño observado en el HTML y sirve como guía para reconstruir o mantener la interfaz.

## 1. Concepto visual

La página usa una estética de **cartel de boxeo de barrio**, combinada con lenguaje de marcador deportivo y folleto político de bolsillo.

- El fondo amarillo recuerda papel de propaganda o cartulina.
- La tinta azul aporta estructura, jerarquía y sensación editorial.
- El rojo funciona como acento competitivo y como esquina rival.
- La tipografía display pesada imita letras de cartel.
- Los bordes gruesos, las sombras duras y las líneas discontinuas refuerzan una apariencia hecha a mano, sin acabados digitales suaves.
- La experiencia está presentada como una “velada ciudadana”: el usuario compara gobiernos, mide indicadores y obtiene un marcador final.

La dirección visual evita el minimalismo corporativo. Se busca una interfaz contundente, informal y de alto contraste.

## 2. Tipografía

La página carga dos familias desde Google Fonts:

- `Alfa Slab One`
- `Barlow Condensed`

### Alfa Slab One

`Alfa Slab One` es la fuente display principal. Se usa para títulos, cifras grandes y elementos que deben sentirse como letras de cartel.

Pesos utilizados:

- `400` — única variante disponible y aplicada en toda la página.

Roles:

- Título principal `El Duelo`
- Títulos de sección `Tu bolsillo` y `Las rondas`
- Títulos de cada ronda
- Cifras del bolsillo
- Valores de las barras
- Marcador final
- Texto de la etiqueta `Gana ... esta ronda`

Escalas observadas:

- H1: `clamp(64px, 22vw, 150px)`, línea `0.82`
- H2: `30px`, línea `1`
- H3: `22px`
- Cifras de bolsillo: `34px`
- Cifras de las esquinas: `clamp(26px, 8vw, 42px)`
- Valores de barras: `17px`
- Marcador: `19px`

### Barlow Condensed

`Barlow Condensed` es la fuente funcional. Su forma estrecha permite mostrar texto compacto sin perder legibilidad.

Pesos utilizados:

- `500` — texto general del cuerpo.
- `700` — etiquetas, ayudas, fechas y textos secundarios con énfasis.
- `800` — cinta superior, aviso de prototipo, lema, botones y textos de fuerte jerarquía.

Escalas observadas:

- Cuerpo: `18px`, línea `1.3`
- Cinta superior: `15px`
- Lema: `clamp(22px, 6vw, 32px)`
- Etiquetas de campos: `20px`
- Ayudas: `15px`
- Fechas: `14px`
- Fuente prevista: `15px`
- Segmentos de importancia: `15px`
- Texto de marcador: `17px`

### Fallbacks

- Para `Barlow Condensed`: `"Arial Narrow"`, `system-ui`, `sans-serif`
- Para `Alfa Slab One`: `Georgia`, `serif`

## 3. Paleta de colores

### Variables principales

| Variable | Hex | Uso principal |
|---|---:|---|
| `--paper` | `#FFD23F` | Fondo principal de la página y texto sobre tinta |
| `--cream` | `#FFF6D6` | Fondo de cards y paneles |
| `--ink` | `#0A2A6B` | Texto principal, bordes, sombras y barra fija |
| `--red` | `#E4262C` | Esquina roja, rival Petro y acentos de alerta |
| `--blue` | `#1F4FD8` | Esquina azul, rival Duque y barras azules |
| `--gr` | `#4B5875` | Texto secundario y fechas |
| `--red-ink` | `#B0181E` | Texto rojo accesible sobre `--cream` y `--paper` (`>= 4.5:1`) |
| `--warn-bg` | `#FFE1B5` | Fondo de badge de dato parcial / advertencia |

### Colores adicionales

| Color | Hex / valor | Uso |
|---|---:|---|
| Blanco | `#FFFFFF` | Inputs, cards de cifras y textos sobre azul/rojo |
| Amarillo oscuro del patrón | `#E9B800` | Puntos del patrón radial sobre el fondo |
| Gris azulado claro | `#9AA6C4` | Fondo rayado de indicador perdido |
| Gris azulado más claro | `#B9C2D9` | Segunda franja del patrón rayado |

### Lectura de la paleta

- `#FFD23F` crea una base cálida y visible, parecida a papel amarillo de campaña.
- `#0A2A6B` es el color estructural. Se usa como tinta, borde y sombra; genera contraste fuerte con el amarillo y el crema.
- `#E4262C` identifica la esquina roja y transmite energía, conflicto y urgencia.
- `#1F4FD8` identifica la esquina azul y funciona como contraparte visual directa del rojo.
- `#FFF6D6` suaviza el contraste del fondo sin abandonar el lenguaje de papel.
- `#4B5875` se reserva para texto secundario con contraste WCAG AA sobre `--cream` y `--paper`.

La composición funciona por contrastes altos:

- Azul sobre amarillo
- Blanco sobre azul
- Blanco sobre rojo
- Azul sobre crema
- Amarillo sobre azul oscuro

## 4. Fondo y textura

El body usa un fondo compuesto:

```css
background:
  var(--paper)
  radial-gradient(#e9b800 1.2px, transparent 1.6px)
  0 0 / 14px 14px;
```

Esto genera una cuadrícula de puntos amarillos oscuros sobre el fondo amarillo. El patrón es pequeño, repetido y visible, dando una textura de impresión económica o cartulina perforada.

El patrón no tiene movimiento y no afecta el contraste del contenido.

## 5. Layout general

### Contenedor principal

```css
main {
  max-width: 720px;
  margin: auto;
  padding: 0 14px 90px;
}
```

- Contenido centrado.
- Ancho máximo de `720px`.
- Margen lateral interno de `14px`.
- Padding inferior de `90px` para dejar espacio al marcador fijo.

### Flujo vertical

La página sigue un flujo vertical:

1. Cinta animada superior
2. Aviso de prototipo
3. Título principal
4. Lema
5. Comparación de esquinas
6. Retador en curso
7. Calculadora “Tu bolsillo”
8. Indicadores “Las rondas”
9. Fuentes previstas
10. Marcador fijo inferior

### Reglas de ancho completo

La cinta y el aviso usan:

```css
margin: 0 -14px;
```

Esto permite que atraviesen el ancho de la pantalla y se alineen con los bordes, aunque estén dentro del flujo general.

## 6. Componentes y cards

### Card principal `.box`

La card base se utiliza para:

- Calculadora de bolsillo
- Cada ronda

Estilo:

- Fondo: `--cream`
- Borde: `3px solid --ink`
- Sombra dura: `6px 6px 0 --ink`
- Padding: `14px`
- Margen inferior: `22px`

La sombra no usa blur. Produce una apariencia de “bloque” o tarjeta impresa, consistente con el resto del diseño.

### Card de esquina `.c`

Las esquinas Duque y Petro usan cards más compactas:

- Borde: `3px solid --ink`
- Padding: `10px`
- Sombra dura: `4px 4px 0 --ink`
- Texto centrado
- Fondo azul o rojo
- Texto blanco

La sección `.corners` usa:

- Dos columnas iguales
- Espacio de `10px`
- Margen inferior de `10px`

### Retador `.ret`

El bloque del retador usa:

- Fondo: `--cream`
- Borde: `3px dashed --ink`
- Padding: `8px`
- Texto centrado
- Peso: `700`

El borde discontinuo diferencia este bloque de las cards sólidas.

### Card de cifra `.rc`

La calculadora muestra tres cifras:

- Tres columnas iguales
- Separación de `8px`
- Cada cifra tiene fondo blanco
- Borde de `2px solid --ink`
- Padding de `8px 4px`
- Texto centrado

Entre cifras existe una línea vertical discontinua:

```css
border-left: 2px dashed var(--ink);
```

Esto crea una lectura de “tres datos consecutivos” sin convertirlos en cards totalmente independientes.

### Card de ronda `.row`

Cada ronda es una `.box` con:

- Título de indicador
- Ayuda “menos es mejor” o “más es mejor”
- Comparación visual Duque/Petro
- Resultado de la ronda
- Selector de importancia

La card tiene un margen inferior de `20px`.

## 7. Comparación Duque vs Petro

### Estructura `.vs`

La comparación usa dos columnas:

```css
grid-template-columns: 1fr 1fr;
gap: 6px;
```

- Columna izquierda: Duque
- Columna derecha: Petro
- Las columnas están alineadas hacia el centro.

### Barras `.bar`

Las barras tienen:

- Altura: `38px`
- Ancho inicial: `0`
- Ancho mínimo: `64px`
- Borde: `3px solid --ink`
- Padding horizontal: `8px`
- Texto blanco
- Fuente: `Alfa Slab One`, `17px`
- Texto sin salto de línea

Comportamiento:

- Duque: barra azul, alineada desde la derecha
- Petro: barra roja, alineada desde la izquierda
- Indicador perdido: fondo rayado gris
- Indicador ganador: color sólido azul o rojo

La barra usa una transición de `1.1s` con curva:

```css
cubic-bezier(.2, .9, .3, 1)
```

La animación se activa cuando la ronda entra en el viewport.

### Resultado `.win`

El resultado de la ronda tiene:

- Fondo: `--ink`
- Texto: `--paper`
- Padding: `4px`
- Texto centrado
- Fuente: `Alfa Slab One`, `16px`
- Rotación ligera de `-1deg`

Esta pequeña inclinación refuerza el carácter de cartel.

## 8. Controles de importancia

Cada ronda incluye un selector con tres opciones:

- `poco`
- `normal`
- `mucho`

### Composición `.seg`

- Controles alineados horizontalmente
- Sin separación externa entre botones
- Texto “Me importa” a la izquierda
- Botones blancos con borde azul
- Botones de `15px`
- Padding: `3px 12px`

### Estado seleccionado

Botón activo:

- Fondo: `--ink`
- Texto: `--paper`
- Estado comunicado mediante `aria-pressed="true"`

No existe un efecto de elevación ni animación de hover. El cambio de estado es directo y muy legible.

## 9. Marcador fijo inferior

El marcador se mantiene fijo al fondo:

```css
position: fixed;
left: 0;
right: 0;
bottom: 0;
z-index: 5;
```

Estilo:

- Fondo: `--ink`
- Texto: blanco
- Padding: `8px 14px`
- Padding inferior incluye `safe-area-inset-bottom`

### Contenido

- Puntuación Duque
- Estado “Empate técnico” o “Va ganando ...”
- Puntuación Petro
- Barra de proporción con dos colores

La barra de proporción:

- Altura: `16px`
- Borde: `2px solid --paper`
- Dos segmentos:
  - Azul para Duque
  - Rojo para Petro

El marcador siempre visible permite que el usuario observe el efecto de sus preferencias sin volver arriba.

## 10. Cinta superior

La cinta superior usa:

- Fondo: `--ink`
- Texto: `--paper`
- Fuente: `Barlow Condensed`
- Peso: `800`
- Tamaño: `15px`
- Espaciado de letras: `0.06em`
- Texto sin salto de línea
- Overflow oculto

La cinta se mueve de forma continua:

```css
animation: m 28s linear infinite;
```

El contenido se desplaza de derecha a izquierda. El movimiento es lento y funciona como señal de “velada” o transmisión.

## 11. Interacciones y comportamiento

### Calculadora

El input recibe un salario mensual y recalcula:

- Mercados disponibles en 2018
- Mercados disponibles en 2022
- Mercados disponibles en 2026

La cifra se presenta con una decimal y coma como separador decimal.

### Selector de importancia

Cada botón modifica un array de importancia:

- `poco` = peso `0`
- `normal` = peso `1`
- `mucho` = peso `3`

El marcador final se recalcula inmediatamente.

### Animación de barras

La página usa `IntersectionObserver`:

- Se observa cada ronda
- Cuando entra al viewport con un umbral de `35%`
- Se asigna el ancho calculado a las barras
- La observación se elimina después de activarse

Esto evita animar todas las barras al cargar la página.

## 12. Accesibilidad

### Contraste

La combinación principal ofrece contraste alto:

- Azul oscuro sobre amarillo
- Azul oscuro sobre crema
- Blanco sobre azul
- Blanco sobre rojo
- Amarillo sobre azul oscuro

### Estados de foco

Los elementos interactivos usan un outline visible:

```css
outline: 3px solid var(--red);
outline-offset: 2px;
```

Se aplica a:

- Botones
- Input numérico

### Estados semánticos

Los botones de importancia usan `aria-pressed`, permitiendo reconocer cuál está seleccionado.

### Movimiento reducido

Con `prefers-reduced-motion: reduce`:

- La cinta deja de animarse
- Las barras dejan de tener transición

Esto permite que usuarios sensibles al movimiento mantengan una experiencia estable.

## 13. Responsive

La página está pensada principalmente para móvil:

- Contenedor máximo de `720px`
- Margen lateral de `14px`
- Tipografía con `clamp()` para adaptarse al ancho
- Cards apiladas verticalmente
- Comparación Duque/Petro en dos columnas compactas
- Marcador fijo con protección para `safe-area-inset`

No existe una media query de layout para escritorio. La página conserva el mismo flujo vertical y se limita a `720px` en pantallas mayores.

## 14. Principios de diseño

- **Contraste extremo:** amarillo, azul, rojo y blanco forman el sistema visual.
- **Formas duras:** bordes de 3px y sombras sin blur.
- **Papel de campaña:** patrón de puntos, textura simple y tipografía de cartel.
- **Competencia visible:** Duque y Petro se representan como esquinas enfrentadas.
- **Jerarquía por escala:** el título y las cifras dominan, mientras el texto funcional permanece compacto.
- **Marcador persistente:** el resultado acompaña al usuario durante toda la lectura.
- **Movimiento funcional:** solo la cinta y las barras usan animación.
- **Claridad de estado:** los botones activos y los indicadores ganadores se distinguen con color y posición.

## 15. Resumen de tokens

```css
:root {
  --paper: #ffd23f;
  --cream: #fff6d6;
  --ink: #0a2a6b;
  --red: #e4262c;
  --blue: #1f4fd8;
  --gr: #4b5875;
  --red-ink: #b0181e;
  --warn-bg: #ffe1b5;
  --tilt: -2deg;
}
```

```css
font-family: "Barlow Condensed", "Arial Narrow", system-ui, sans-serif;
font-family: "Alfa Slab One", Georgia, serif;
```

```css
border: 3px solid var(--ink);
box-shadow: 6px 6px 0 var(--ink);
border-radius: 0;
```

La interfaz no usa bordes redondeados (salvo los círculos sunburst y halos de esquina en el ring). El lenguaje visual se construye con rectángulos, líneas gruesas, sombras duras y una composición editorial directa.

## 16. Evolución v3 — Character Select, Ring y Animaciones GSAP

- **Inclinación unificada (`--tilt: -2deg`):** todo elemento inclinado (títulos con sombra, emblema `VS`, estallido `¡CHOQUE!`, sello `¡GANA!`) comparte exactamente `var(--tilt)`.
- **Componentes estandarizados (`global.css` + `src/components/ui/`):** `.poster-title`, `.poster-subtitle`, `.poster-kicker`, `.poster-box`, `.poster-box-sm`, `.poster-dashed`, `.poster-pill`, `.poster-badge` y `PosterButton.astro`.
- **Character Select (`/`):**
  - Ring siempre visible con alturas fijas (cero saltos de layout entre estado vacío y seleccionado) y sin preview en hover.
  - Grilla arcade de 12 mandatos con retratos full-bleed: desaturados (`grayscale opacity-55`) por defecto y a color en hover/selección.
- **Cortina de transición y Ring de combate (`/duelo` — GSAP `src/lib/animations.ts`):**
  - Al pulsar **COMENZAR DUELO**, dos paneles diagonales con corte en zig-zag encajado (`inset: 0`) se cierran sobre la home con fondo transparente, disparan grieta de rayo + screen shake + avatares + `VS` gigante, y se abren suavemente al entrar a `/duelo`.
  - El escenario de combate representa un ring de boxeo (postes azul/rojo, tres cuerdas horizontales, lona y cabecera `ROUND X — INDICADOR`). El perdedor de cada round permanece en su esquina con tambaleo y estrellitas.
  - El **Veredicto final** reemplaza el ring al terminar y presenta un cartel de campeón centrado únicamente en el ganador (usando `public/wins-avatars/` cuando existe), acompañado de tarjetas claras de **"¿Por qué ganó?"** en español sencillo y el único CTA **← ELEGIR OTROS PRESIDENTES**.
  - Todas las animaciones GSAP respetan `prefers-reduced-motion: reduce`.
