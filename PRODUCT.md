# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Ciudadanos colombianos jóvenes y adultos conectados principalmente desde el celular que participan en conversaciones políticas cotidianas por WhatsApp, Instagram o TikTok, pero que están cansados de la pelea partidista sin datos y de los informes económicos técnicos imposibles de entender.

## Product Purpose

Comparar los 12 mandatos presidenciales de Colombia (1982–presente) traduciendo los resultados netos de cada gobierno a lenguaje sencillo, para que cualquier ciudadano entienda qué pasó y por qué con evidencia verificable.

## Positioning

Neutralidad apartidista: compara mandatos frente a frente con métricas netas y lenguaje cotidiano sin tomar partido ni usar jerga económica inaccesible.

## Operating Context

Uso cotidiano desde el teléfono móvil en medio de conversaciones y debates informales en redes sociales y mensajería (WhatsApp, Instagram, TikTok).

## Capabilities and Constraints

- Selector de 12 mandatos presidenciales (1982–presente) en `/` y vista de duelo (`/duelo` y rutas compartibles `/duelo/[azul]/[rojo]`) con rounds animados, marcador fijo, veredicto del ganador e imágenes Open Graph dinámicas (`/og/...`).
- Superficies complementarias: `/bolsillo` (calculadora de poder adquisitivo cotidiano), `/ranking` (tabla comparativa entre mandatos), `/ficha` (ficha detallada y evolución anual por mandato) y `/datos` (metodología, fuentes oficiales y trazabilidad).
- Regla editorial estricta: neutralidad apartidista en todo contenido, comparación y resultado; las series sin cobertura oficial o corte cerrado se marcan explícitamente como no disponibles (`unavailable`), nunca estimadas ni fabricadas.
- Restricciones de accesibilidad y otros criterios complementarios: por definir.

## Brand Commitments

- Nombre: **Duelo Presidencial**.
- Metáfora editorial: cartel de boxeo de barrio (esquina azul vs. esquina roja) en español claro y directo.
- Activos existentes: retratos en `public/portraits/`, avatares en `public/avatars/` y avatares de victoria en `public/wins-avatars/` (actualmente poblados para `uribe.png` y `petro.png`).

## Evidence on Hand

- `src/data/mandates.ts`: catálogo de 12 mandatos con fechas y partido.
- `src/data/duel.ts`: conjunto de datos oficial auditado (`IS_DEMO_DATA = false`) para 14 indicadores, con institución, nombre de serie, URL y fecha de corte.
- `src/data/series.ts`: series anuales por mandato para visualizaciones de evolución e historial.
- `src/data/pocket.ts`: cálculo de poder adquisitivo cotidiano (`mercados`, `gasolina`, `dolares`, `arriendo`) sobre `OFFICIAL_RESULTS` y salarios de referencia.

## Product Principles

- **Neutralidad apartidista primero:** presentar resultados comparables sin sesgo ni editorialización partidista.
- **Lenguaje claro sobre jerga técnica:** traducir indicadores económicos y sociales a impacto comprensible para cualquier ciudadano.
- **Diseñado para el celular:** experiencia rápida, legible y compartible en el contexto de conversaciones cotidianas.
- **Transparencia de datos:** distinguir claramente entre datos de demostración y cifras oficiales auditadas con fuente y fecha de corte.
