# Official Duel Data & Indicator Selector

Branch: `feat/official-duel-data`
Status: done

## Specs

- S1: Reemplazar los datos de demostración (`IS_DEMO_DATA = true`) por series oficiales auditables y verificables para los 12 mandatos presidenciales de Colombia (1982–presente: Betancur, Barco, Gaviria, Samper, Pastrana, Uribe I, Uribe II, Santos I, Santos II, Duque, Petro y De la Espriella).
- S2: CERO cifras inventadas ni estimaciones sin respaldo. Si una serie oficial no existe para un cuatrienio (o para el gobierno en curso), marcarla explícitamente como `unavailable` o `methodology-break` con su nota; nunca inventar números.
- S3: Usar variación neta del mandato (`entregó - recibió`, o variación porcentual en niveles de precio como TRM y gasolina) respetando las fechas constitucionales de posesión y entrega (7 de agosto, o último corte oficial disponible).
- S4: Cada dato debe incluir trazabilidad: institución, nombre de la serie/dataset, URL oficial, fecha de corte y nota metodológica cuando haya empalmes (ej. ENH -> ECH -> GEIH, o tasa oficial -> TRM en nov 1991).
- S5: En cada indicador y mandato, redactar una explicación en español claro y directo (máx. 2 frases, sin jerga técnica ni sesgo partidista) que responda: QUÉ pasó y POR QUÉ (medidas concretas del gobierno, decisiones del Banco de la República, reformas aprobadas o hundidas en el Congreso, o choques externos).
- S6: Recopilar los 14 indicadores oficiales:
  1. PIB real y PIB per cápita — DANE, Banco de la República
  2. Inflación (IPC anual) — DANE, Banco de la República
  3. Desempleo — DANE (ENH, ECH, GEIH)
  4. Salario mínimo nominal y real — Ministerio del Trabajo, decretos anuales
  5. Tasa de cambio (TRM / tasa oficial previa a 1991) — Banco de la República
  6. Tasa de interés de política monetaria — Banco de la República
  7. Precio de la gasolina — Ministerio de Minas y Energía, CREG
  8. Pobreza monetaria y coeficiente de Gini — DANE
  9. Deuda pública (% del PIB) y déficit fiscal — MinHacienda, Banco de la República
  10. Inversión extranjera directa (IED) — Banco de la República (Balanza de Pagos)
  11. Seguridad (tasa de homicidios por 100 mil hab. y/o secuestro/extorsión) — Policía Nacional, MinDefensa, Medicina Legal
  12. Educación (cobertura neta escolar/superior o resultados Pruebas Saber/PISA) — Ministerio de Educación Nacional (MEN), ICFES
  13. Agro (crecimiento PIB agropecuario o producción/hectáreas) — DANE, Ministerio de Agricultura
  14. Turismo (llegada de visitantes no residentes / divisas por turismo) — Migración Colombia, MinCIT, Banco de la República
- S7: Actualizar el esquema tipado en `src/data/duel.ts` (o `src/domain/duel/`) con fuentes verificadas y explicaciones claras.
- S8: Permitir que el usuario elija o filtre qué 6 indicadores pelean en el duelo (o usar los 6 principales por defecto con opción de cambiar rondas), manteniendo el lenguaje sencillo en la UI ("Bajó X pts", "Subió X%").
- S9: Mostrar el enlace a la fuente oficial y fecha de corte en el veredicto y quitar `IS_DEMO_DATA = true` una vez verificados los datos.
- S10: Validar con pruebas unitarias del motor de puntaje y `pnpm run build`.

## Tasks

- [x] T1 | S1, S2, S3, S4, S6 | inline | Research official series for indicators 1–7 across all 12 mandates | commit: pending
- [x] T2 | S1, S2, S3, S4, S6 | inline | Research official series for indicators 8–14 across all 12 mandates | commit: pending
- [x] T3 | S1–S7, S9 | inline | Implement typed schema, verified data, plain-language explanations, and scoring engine in `src/data/duel.ts` | commit: pending
- [x] T4 | S8, S9 | inline | Add 6-indicator selector UI in CharacterSelect and render official source links + cutoff dates in DuelArena verdict | commit: pending
- [x] T5 | S10 | inline | Add unit tests for scoring engine and run `pnpm run build` | commit: pending

## Log

- L1: User requested replacing `IS_DEMO_DATA = true` with auditable official series for Colombia's 12 presidential mandates (1982–present) across 14 indicators, strict zero-fabrication rules (`unavailable` / `methodology-break`), full traceability, plain-language 2-sentence explanations, 6-indicator filter/selector UI, verdict source links + cutoff dates, unit tests, and `pnpm run build`.
- L2: Engram `mem_current_project` returned `cwd: C:\Users\OZZYO\.gemini\config\plugins\gentle-ai-engram` instead of `C:\Dev\duelo-presidencial`, so initial project-scoped Engram reads were skipped per protocol.
