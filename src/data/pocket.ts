import { MANDATES, type MandateSlug } from "./mandates.ts";
import { OFFICIAL_RESULTS, type DataStatus } from "./duel.ts";

export type PocketItemId = "mercados" | "gasolina" | "dolares" | "arriendo";

export const POCKET_ITEM_IDS: PocketItemId[] = [
	"dolares",
	"gasolina",
	"mercados",
	"arriendo",
];

export const DEFAULT_MONTHLY_SALARY_COP = 1_750_905;

export const SALARY_PRESETS_COP = [
	{ label: "1 SMMLV", value: 1_750_905 },
	{ label: "$2M", value: 2_000_000 },
	{ label: "$4M", value: 4_000_000 },
	{ label: "$8M", value: 8_000_000 },
] as const;

export interface PocketBasketItem {
	id: PocketItemId;
	title: string;
	unitLabel: string;
	unitSingular: string;
	status: DataStatus;
	startPriceCop: number | null;
	endPriceCop: number | null;
	institution: string;
	seriesName: string;
	sourceUrl: string;
	cutoffDate: string;
	methodologyNote?: string;
}

export interface PocketResult {
	itemId: PocketItemId;
	status: DataStatus | "invalid-salary";
	startUnits: number | null;
	endUnits: number | null;
	netChangePct: number | null;
	labelStart: string;
	labelEnd: string;
}

const DANE_IPC_URL =
	"https://www.dane.gov.co/index.php/estadisticas-por-tema/precios-y-costos/indice-de-precios-al-consumidor-ipc";

function buildMandatePocketItems(slug: MandateSlug): Record<PocketItemId, PocketBasketItem> {
	const dolarRec = OFFICIAL_RESULTS[slug].dolar;
	const gasolinaRec = OFFICIAL_RESULTS[slug].gasolina;
	const mandate = MANDATES.find((m) => m.slug === slug);
	const fallbackCutoff = mandate?.handoverDate ?? "2026-08-31";

	return {
		dolares: {
			id: "dolares",
			title: "Dólares (TRM)",
			unitLabel: "dólares",
			unitSingular: "dólar",
			status: dolarRec.status,
			startPriceCop: dolarRec.startValue ?? null,
			endPriceCop: dolarRec.endValue ?? null,
			institution: dolarRec.institution,
			seriesName: dolarRec.seriesName,
			sourceUrl: dolarRec.sourceUrl,
			cutoffDate: dolarRec.cutoffDate,
			methodologyNote: dolarRec.methodologyNote,
		},
		gasolina: {
			id: "gasolina",
			title: "Gasolina corriente",
			unitLabel: "galones",
			unitSingular: "galón",
			status: gasolinaRec.status,
			startPriceCop: gasolinaRec.startValue ?? null,
			endPriceCop: gasolinaRec.endValue ?? null,
			institution: gasolinaRec.institution,
			seriesName: gasolinaRec.seriesName,
			sourceUrl: gasolinaRec.sourceUrl,
			cutoffDate: gasolinaRec.cutoffDate,
			methodologyNote: gasolinaRec.methodologyNote,
		},
		mercados: {
			id: "mercados",
			title: "Mercados (canasta)",
			unitLabel: "mercados",
			unitSingular: "mercado",
			status: "unavailable",
			startPriceCop: null,
			endPriceCop: null,
			institution: "DANE",
			seriesName: "IPC Alimentos y bebidas no alcohólicas (índice base, sin precio único nacional en COP)",
			sourceUrl: DANE_IPC_URL,
			cutoffDate: fallbackCutoff,
			methodologyNote:
				"El DANE publica variaciones porcentuales del IPC de alimentos, no un precio único nacional en pesos comparable por canasta.",
		},
		arriendo: {
			id: "arriendo",
			title: "Arriendo urbano",
			unitLabel: "meses de arriendo",
			unitSingular: "mes de arriendo",
			status: "unavailable",
			startPriceCop: null,
			endPriceCop: null,
			institution: "DANE",
			seriesName: "IPC Alojamiento, agua, electricidad y arriendo efectivo (sin canon único nacional en COP)",
			sourceUrl: DANE_IPC_URL,
			cutoffDate: fallbackCutoff,
			methodologyNote:
				"El DANE reporta variación porcentual de arriendos dentro del IPC, sin tarifa única nacional en pesos comparable entre cuatrienios.",
		},
	};
}

export const POCKET_ITEMS_BY_MANDATE: Record<MandateSlug, Record<PocketItemId, PocketBasketItem>> = {
	"betancur-1982": buildMandatePocketItems("betancur-1982"),
	"barco-1986": buildMandatePocketItems("barco-1986"),
	"gaviria-1990": buildMandatePocketItems("gaviria-1990"),
	"samper-1994": buildMandatePocketItems("samper-1994"),
	"pastrana-1998": buildMandatePocketItems("pastrana-1998"),
	"uribe-2002": buildMandatePocketItems("uribe-2002"),
	"uribe-2006": buildMandatePocketItems("uribe-2006"),
	"santos-2010": buildMandatePocketItems("santos-2010"),
	"santos-2014": buildMandatePocketItems("santos-2014"),
	"duque-2018": buildMandatePocketItems("duque-2018"),
	"petro-2022": buildMandatePocketItems("petro-2022"),
	"espriella-2026": buildMandatePocketItems("espriella-2026"),
};

function formatUnitsLabel(units: number, item: PocketBasketItem): string {
	const formatted = units.toLocaleString("es-CO", { maximumFractionDigits: 1 });
	const isSingular = formatted === "1" || Math.abs(units - 1) < 1e-9;
	const unit = isSingular ? item.unitSingular : item.unitLabel;
	return `${formatted} ${unit}`;
}

export function calculatePocketPower(
	salaryCop: number,
	item: PocketBasketItem,
): PocketResult {
	if (!Number.isFinite(salaryCop) || salaryCop <= 0) {
		return {
			itemId: item.id,
			status: "invalid-salary",
			startUnits: null,
			endUnits: null,
			netChangePct: null,
			labelStart: "Salario inválido",
			labelEnd: "Salario inválido",
		};
	}

	if (
		item.status === "unavailable" ||
		item.startPriceCop === null ||
		item.endPriceCop === null ||
		item.startPriceCop <= 0 ||
		item.endPriceCop <= 0
	) {
		return {
			itemId: item.id,
			status: "unavailable",
			startUnits: null,
			endUnits: null,
			netChangePct: null,
			labelStart: "Sin dato comparable",
			labelEnd: "Sin dato comparable",
		};
	}

	const startUnits = salaryCop / item.startPriceCop;
	const endUnits = salaryCop / item.endPriceCop;
	const netChangePct = ((endUnits - startUnits) / startUnits) * 100;

	return {
		itemId: item.id,
		status: item.status,
		startUnits,
		endUnits,
		netChangePct,
		labelStart: formatUnitsLabel(startUnits, item),
		labelEnd: formatUnitsLabel(endUnits, item),
	};
}
