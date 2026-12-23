import type { MandateSlug } from "./mandates.ts";

export type IndicatorId =
	| "inflacion"
	| "desempleo"
	| "seguridad"
	| "pib"
	| "dolar"
	| "deuda"
	| "salario_minimo"
	| "tasa_politica"
	| "gasolina"
	| "pobreza"
	| "ied"
	| "educacion"
	| "agro"
	| "turismo";

export type WindowMode = "full" | "equal-window";

export type ComparisonMode = "raw" | "era-normalized";

export interface IndicatorDef {
	id: IndicatorId;
	title: string;
	question: string;
	hint: string;
	direction: "lower-is-better" | "higher-is-better";
	unit: string;
	shortUnit: string;
	isDefault?: boolean;
}

export const DEFAULT_INDICATOR_IDS: IndicatorId[] = [
	"inflacion",
	"desempleo",
	"seguridad",
	"pib",
	"dolar",
	"deuda",
];

export const INDICATORS: IndicatorDef[] = [
	{
		id: "inflacion",
		title: "Inflación",
		question: "¿Subió o bajó el costo de vida?",
		hint: "Gana quien más logró bajarla",
		direction: "lower-is-better",
		unit: "puntos",
		shortUnit: "pts",
		isDefault: true,
	},
	{
		id: "desempleo",
		title: "Desempleo",
		question: "¿Hubo más o menos gente sin trabajo?",
		hint: "Gana quien más redujo el desempleo",
		direction: "lower-is-better",
		unit: "puntos",
		shortUnit: "pts",
		isDefault: true,
	},
	{
		id: "seguridad",
		title: "Seguridad",
		question: "¿Bajaron o subieron los homicidios?",
		hint: "Gana quien más bajó la tasa por 100 mil hab.",
		direction: "lower-is-better",
		unit: "pts",
		shortUnit: "pts",
		isDefault: true,
	},
	{
		id: "pib",
		title: "Crecimiento",
		question: "¿La economía aceleró o se frenó?",
		hint: "Gana quien dejó mejor ritmo de crecimiento",
		direction: "higher-is-better",
		unit: "puntos",
		shortUnit: "pts",
		isDefault: true,
	},
	{
		id: "dolar",
		title: "Dólar",
		question: "¿Se encareció o bajó el dólar?",
		hint: "Gana quien menos dejó subir el dólar",
		direction: "lower-is-better",
		unit: "%",
		shortUnit: "%",
		isDefault: true,
	},
	{
		id: "deuda",
		title: "Deuda pública",
		question: "¿El país quedó más o menos endeudado?",
		hint: "Gana quien menos subió la deuda frente al PIB",
		direction: "lower-is-better",
		unit: "pts del PIB",
		shortUnit: "pts",
		isDefault: true,
	},
	{
		id: "salario_minimo",
		title: "Salario mínimo real",
		question: "¿El mínimo ganó o perdió poder de compra?",
		hint: "Gana quien más aumentó el salario por encima de la inflación",
		direction: "higher-is-better",
		unit: "puntos",
		shortUnit: "pts",
	},
	{
		id: "tasa_politica",
		title: "Tasa de interés",
		question: "¿El crédito quedó más caro o más barato?",
		hint: "Gana quien entregó una tasa de referencia más baja",
		direction: "lower-is-better",
		unit: "puntos",
		shortUnit: "pts",
	},
	{
		id: "gasolina",
		title: "Gasolina",
		question: "¿Cuánto subió el galón de gasolina?",
		hint: "Gana quien menos encareció la gasolina corriente",
		direction: "lower-is-better",
		unit: "%",
		shortUnit: "%",
	},
	{
		id: "pobreza",
		title: "Pobreza monetaria",
		question: "¿Subió o bajó la población en pobreza?",
		hint: "Gana quien más redujo la pobreza monetaria",
		direction: "lower-is-better",
		unit: "puntos",
		shortUnit: "pts",
	},
	{
		id: "ied",
		title: "Inversión extranjera",
		question: "¿Llegó más o menos capital extranjero?",
		hint: "Gana quien más aumentó la inversión extranjera directa",
		direction: "higher-is-better",
		unit: "%",
		shortUnit: "%",
	},
	{
		id: "educacion",
		title: "Educación (PISA)",
		question: "¿Mejoraron o bajaron los resultados escolares?",
		hint: "Gana quien más subió el puntaje promedio PISA",
		direction: "higher-is-better",
		unit: "puntos",
		shortUnit: "pts",
	},
	{
		id: "agro",
		title: "Agro",
		question: "¿El campo creció más o se frenó?",
		hint: "Gana quien dejó mejor crecimiento del PIB agropecuario",
		direction: "higher-is-better",
		unit: "puntos",
		shortUnit: "pts",
	},
	{
		id: "turismo",
		title: "Turismo",
		question: "¿Llegaron más o menos visitantes del exterior?",
		hint: "Gana quien más aumentó la llegada de no residentes",
		direction: "higher-is-better",
		unit: "%",
		shortUnit: "%",
	},
];

export function resolveIndicators(selectedIds?: IndicatorId[]): IndicatorDef[] {
	if (!selectedIds || selectedIds.length !== 6) {
		return DEFAULT_INDICATOR_IDS.map((id) => INDICATORS.find((ind) => ind.id === id)!);
	}
	const unique = Array.from(new Set(selectedIds));
	if (unique.length !== 6) {
		return DEFAULT_INDICATOR_IDS.map((id) => INDICATORS.find((ind) => ind.id === id)!);
	}
	const resolved = unique
		.map((id) => INDICATORS.find((ind) => ind.id === id))
		.filter((item): item is IndicatorDef => Boolean(item));
	if (resolved.length !== 6) {
		return DEFAULT_INDICATOR_IDS.map((id) => INDICATORS.find((ind) => ind.id === id)!);
	}
	return resolved;
}

export function buildDuelUrl(options: {
	blue: MandateSlug;
	red: MandateSlug;
	rounds?: IndicatorId[];
	windowMode?: WindowMode;
	comparisonMode?: ComparisonMode;
	autoFillComparable?: boolean;
}): string {
	const base = `/duelo/${options.blue}/${options.red}/`;
	const params = new URLSearchParams();
	if (options.rounds && options.rounds.length > 0) {
		const resolved = resolveIndicators(options.rounds).map((ind) => ind.id);
		if (resolved.join(",") !== DEFAULT_INDICATOR_IDS.join(",")) {
			params.set("rondas", resolved.join(","));
		}
	}
	if (options.windowMode === "equal-window") {
		params.set("ventana", "igual");
	}
	if (options.comparisonMode === "era-normalized") {
		params.set("comparacion", "epoca");
	}
	if (options.autoFillComparable) {
		params.set("completar", "1");
	}
	const qs = params.toString();
	return qs ? `${base}?${qs}` : base;
}
