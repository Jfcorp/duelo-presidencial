import {
	MANDATES,
	getMandateBySlug,
	type MandateSlug,
	type MandateSummary,
} from "./mandates.ts";
import {
	OFFICIAL_RESULTS,
	buildDuelUrl,
	getIndicatorById,
	getMandateRecord,
	type DataStatus,
	type IndicatorDef,
	type IndicatorId,
	type MandateIndicatorRecord,
	type WindowMode,
} from "./duel.ts";

export type SeriesIndicatorId =
	| "inflacion"
	| "desempleo"
	| "pib"
	| "dolar"
	| "salario_minimo"
	| "tasa_politica";

export const SERIES_INDICATOR_IDS: SeriesIndicatorId[] = [
	"inflacion",
	"desempleo",
	"pib",
	"dolar",
	"salario_minimo",
	"tasa_politica",
];

export interface AnnualSeriesEntry {
	indicatorId: SeriesIndicatorId;
	mandateSlug: MandateSlug;
	values: [number | null, number | null, number | null, number | null];
	yearLabels: [string, string, string, string];
	status: DataStatus;
	unit: string;
	institution: string;
	seriesName: string;
	sourceUrl: string;
	cutoffDate: string;
	methodologyNote?: string;
}

const MANDATE_YEAR_LABELS: Record<MandateSlug, [string, string, string, string]> = {
	"betancur-1982": ["Año 1 (1983)", "Año 2 (1984)", "Año 3 (1985)", "Año 4 (1986)"],
	"barco-1986": ["Año 1 (1987)", "Año 2 (1988)", "Año 3 (1989)", "Año 4 (1990)"],
	"gaviria-1990": ["Año 1 (1991)", "Año 2 (1992)", "Año 3 (1993)", "Año 4 (1994)"],
	"samper-1994": ["Año 1 (1995)", "Año 2 (1996)", "Año 3 (1997)", "Año 4 (1998)"],
	"pastrana-1998": ["Año 1 (1999)", "Año 2 (2000)", "Año 3 (2001)", "Año 4 (2002)"],
	"uribe-2002": ["Año 1 (2003)", "Año 2 (2004)", "Año 3 (2005)", "Año 4 (2006)"],
	"uribe-2006": ["Año 1 (2007)", "Año 2 (2008)", "Año 3 (2009)", "Año 4 (2010)"],
	"santos-2010": ["Año 1 (2011)", "Año 2 (2012)", "Año 3 (2013)", "Año 4 (2014)"],
	"santos-2014": ["Año 1 (2015)", "Año 2 (2016)", "Año 3 (2017)", "Año 4 (2018)"],
	"duque-2018": ["Año 1 (2019)", "Año 2 (2020)", "Año 3 (2021)", "Año 4 (2022)"],
	"petro-2022": ["Año 1 (2023)", "Año 2 (2024)", "Año 3 (2025)", "Año 4 (2026)"],
	"espriella-2026": ["Año 1 (2026*)", "Año 2 (2027)", "Año 3 (2028)", "Año 4 (2029)"],
};

const SERIES_UNITS: Record<SeriesIndicatorId, string> = {
	inflacion: "%",
	desempleo: "%",
	pib: "%",
	dolar: "COP",
	salario_minimo: "pts",
	tasa_politica: "%",
};

function makeSeriesEntry(
	mandateSlug: MandateSlug,
	indicatorId: SeriesIndicatorId,
	values: [number | null, number | null, number | null, number | null],
	overrides?: {
		status?: DataStatus;
		seriesName?: string;
		cutoffDate?: string;
		methodologyNote?: string;
	},
): AnnualSeriesEntry {
	const base = OFFICIAL_RESULTS[mandateSlug][indicatorId];
	const allNull = values.every((v) => v === null);
	return {
		indicatorId,
		mandateSlug,
		values,
		yearLabels: MANDATE_YEAR_LABELS[mandateSlug],
		status: overrides?.status ?? (allNull ? "unavailable" : base.status),
		unit: SERIES_UNITS[indicatorId],
		institution: base.institution,
		seriesName: overrides?.seriesName ?? base.seriesName,
		sourceUrl: base.sourceUrl,
		cutoffDate: overrides?.cutoffDate ?? base.cutoffDate,
		methodologyNote: overrides?.methodologyNote ?? base.methodologyNote,
	};
}

export const ANNUAL_SERIES: Record<MandateSlug, Record<SeriesIndicatorId, AnnualSeriesEntry>> = {
	"betancur-1982": {
		inflacion: makeSeriesEntry("betancur-1982", "inflacion", [16.64, 18.28, 22.45, 20.95]),
		desempleo: makeSeriesEntry("betancur-1982", "desempleo", [null, 13.4, 14.1, 14.1], {
			methodologyNote:
				"Serie histórica ENH 7 áreas metropolitanas; la medición unificada inicia en 1984 (13,4%).",
		}),
		pib: makeSeriesEntry("betancur-1982", "pib", [null, null, 3.1, 5.8], {
			methodologyNote:
				"Años 1985–1986 de Cuentas Nacionales empalmadas DANE/BanRep; 1983–1984 varían según año base y se omiten.",
		}),
		dolar: makeSeriesEntry("betancur-1982", "dolar", [null, null, null, 194.3], {
			methodologyNote:
				"Años 1–3 sin cierre diario TRM (creada en 1991); año 4 muestra la tasa oficial promedio anual de 1986 ($194,30).",
		}),
		salario_minimo: makeSeriesEntry("betancur-1982", "salario_minimo", [null, null, null, 3.05], {
			methodologyNote:
				"Años 1–3 omitidos por unificación de tarifas en 1984; año 4 muestra el margen real SMMLV vs IPC de 1986 (+3,05 pts).",
		}),
		tasa_politica: makeSeriesEntry("betancur-1982", "tasa_politica", [null, null, null, null]),
	},
	"barco-1986": {
		inflacion: makeSeriesEntry("barco-1986", "inflacion", [24.02, 28.12, 26.12, 32.36]),
		desempleo: makeSeriesEntry("barco-1986", "desempleo", [13.5, 12.8, 11.0, 10.3]),
		pib: makeSeriesEntry("barco-1986", "pib", [5.4, 4.1, 3.4, 4.3]),
		dolar: makeSeriesEntry("barco-1986", "dolar", [null, null, null, 502.4], {
			methodologyNote:
				"Años 1–3 sin serie diaria comparable en este corte; año 4 muestra la tasa oficial promedio anual de 1990 ($502,40).",
		}),
		salario_minimo: makeSeriesEntry("barco-1986", "salario_minimo", [null, null, null, -6.36], {
			methodologyNote:
				"Año 4 refleja el margen real de 1990 (-6,36 pts); años intermedios sin desagregado comparable en este corte.",
		}),
		tasa_politica: makeSeriesEntry("barco-1986", "tasa_politica", [null, null, null, null]),
	},
	"gaviria-1990": {
		inflacion: makeSeriesEntry("gaviria-1990", "inflacion", [26.82, 25.13, 22.6, 22.59]),
		desempleo: makeSeriesEntry("gaviria-1990", "desempleo", [9.8, 9.2, 7.8, 7.9]),
		pib: makeSeriesEntry("gaviria-1990", "pib", [2.0, 4.4, 5.9, 5.1], {
			status: "methodology-break",
			methodologyNote:
				"Serie empalmada de crecimiento real anual del PIB (1991–1994) alineada con el cierre de 5,1% en 1994.",
		}),
		dolar: makeSeriesEntry("gaviria-1990", "dolar", [null, null, null, 811.91], {
			methodologyNote:
				"La TRM inició en noviembre de 1991; año 4 registra la TRM certificada del 7 de agosto de 1994 ($811,91).",
		}),
		salario_minimo: makeSeriesEntry("gaviria-1990", "salario_minimo", [null, null, null, -1.49], {
			methodologyNote:
				"Año 4 registra el margen real de 1994 (-1,49 pts); años 1–3 sin desagregado en este corte.",
		}),
		tasa_politica: makeSeriesEntry("gaviria-1990", "tasa_politica", [null, null, null, null]),
	},
	"samper-1994": {
		inflacion: makeSeriesEntry("samper-1994", "inflacion", [19.46, 21.63, 17.68, 16.7]),
		desempleo: makeSeriesEntry("samper-1994", "desempleo", [8.7, 12.0, 12.1, 15.4]),
		pib: makeSeriesEntry("samper-1994", "pib", [5.2, 2.1, 3.4, 0.6]),
		dolar: makeSeriesEntry("samper-1994", "dolar", [null, null, null, 1364.9], {
			methodologyNote:
				"Año 4 registra la TRM certificada de entrega el 7 de agosto de 1998 ($1.364,90); años 1–3 sin corte anual homologado en esta tabla.",
		}),
		salario_minimo: makeSeriesEntry("samper-1994", "salario_minimo", [null, null, null, 1.8], {
			methodologyNote:
				"Año 4 registra el margen real de 1998 (+1,80 pts); años 1–3 sin desagregado en este corte.",
		}),
		tasa_politica: makeSeriesEntry("samper-1994", "tasa_politica", [null, null, null, null]),
	},
	"pastrana-1998": {
		inflacion: makeSeriesEntry("pastrana-1998", "inflacion", [9.23, 8.75, 7.65, 6.99]),
		desempleo: makeSeriesEntry("pastrana-1998", "desempleo", [19.5, 20.1, 17.8, 15.6]),
		pib: makeSeriesEntry("pastrana-1998", "pib", [-4.2, 2.9, 1.4, 1.5]),
		dolar: makeSeriesEntry("pastrana-1998", "dolar", [null, null, null, 2670.61], {
			methodologyNote:
				"Año 4 registra la TRM certificada de entrega el 7 de agosto de 2002 ($2.670,61); años 1–3 sin corte anual en esta tabla.",
		}),
		salario_minimo: makeSeriesEntry("pastrana-1998", "salario_minimo", [null, null, null, 1.01], {
			methodologyNote:
				"Año 4 registra el margen real de 2002 (+1,01 pts: alza 8,0% vs IPC 6,99%).",
		}),
		tasa_politica: makeSeriesEntry("pastrana-1998", "tasa_politica", [12.0, null, null, 4.75], {
			methodologyNote:
				"La tasa de intervención inició en diciembre de 1999 (12,00%); año 4 muestra agosto de 2002 (4,75%).",
		}),
	},
	"uribe-2002": {
		inflacion: makeSeriesEntry("uribe-2002", "inflacion", [6.49, 5.5, 4.85, 4.48]),
		desempleo: makeSeriesEntry("uribe-2002", "desempleo", [null, null, null, 13.0], {
			methodologyNote:
				"Transición ECH→GEIH en 2006; solo se fija el cierre empalmado de 2006 (13,0%) para evitar mezclar proyecciones censales.",
		}),
		pib: makeSeriesEntry("uribe-2002", "pib", [3.9, 5.3, 4.7, 6.7]),
		dolar: makeSeriesEntry("uribe-2002", "dolar", [2778.21, 2389.75, 2284.22, 2238.79], {
			seriesName: "TRM cierre de año (31 de diciembre)",
		}),
		salario_minimo: makeSeriesEntry("uribe-2002", "salario_minimo", [null, null, null, 2.42], {
			methodologyNote:
				"Año 4 registra el margen real de 2006 (+2,42 pts: alza 6,90% vs IPC 4,48%).",
		}),
		tasa_politica: makeSeriesEntry("uribe-2002", "tasa_politica", [7.25, 6.5, 6.0, 7.5], {
			seriesName: "Tasa de intervención de política monetaria (cierre diciembre)",
		}),
	},
	"uribe-2006": {
		inflacion: makeSeriesEntry("uribe-2006", "inflacion", [5.69, 7.67, 2.0, 3.17]),
		desempleo: makeSeriesEntry("uribe-2006", "desempleo", [null, null, null, 11.4], {
			status: "methodology-break",
			methodologyNote:
				"Solo se fija el cierre comparable de 2010 (11,4%) bajo la misma base GEIH de la tabla principal.",
		}),
		pib: makeSeriesEntry("uribe-2006", "pib", [6.7, 3.3, 1.1, 4.5]),
		dolar: makeSeriesEntry("uribe-2006", "dolar", [2014.76, 2243.59, 2044.23, 1913.98], {
			seriesName: "TRM cierre de año (31 de diciembre)",
		}),
		salario_minimo: makeSeriesEntry("uribe-2006", "salario_minimo", [null, null, null, 0.43], {
			methodologyNote:
				"Año 4 registra el margen real de 2010 (+0,43 pts: alza 3,60% vs IPC 3,17%).",
		}),
		tasa_politica: makeSeriesEntry("uribe-2006", "tasa_politica", [9.5, 9.5, 3.5, 3.0], {
			seriesName: "Tasa de intervención de política monetaria (cierre diciembre)",
		}),
	},
	"santos-2010": {
		inflacion: makeSeriesEntry("santos-2010", "inflacion", [3.73, 2.44, 1.94, 3.66]),
		desempleo: makeSeriesEntry("santos-2010", "desempleo", [10.8, 10.4, 9.6, 9.1]),
		pib: makeSeriesEntry("santos-2010", "pib", [6.9, 3.9, 5.1, 4.5]),
		dolar: makeSeriesEntry("santos-2010", "dolar", [1942.7, 1768.23, 1926.83, 2392.46], {
			seriesName: "TRM cierre de año (31 de diciembre)",
		}),
		salario_minimo: makeSeriesEntry("santos-2010", "salario_minimo", [null, null, null, 0.84], {
			methodologyNote:
				"Año 4 registra el margen real de 2014 (+0,84 pts: alza 4,50% vs IPC 3,66%).",
		}),
		tasa_politica: makeSeriesEntry("santos-2010", "tasa_politica", [4.75, 4.25, 3.25, 4.5], {
			seriesName: "Tasa de intervención de política monetaria (cierre diciembre)",
		}),
	},
	"santos-2014": {
		inflacion: makeSeriesEntry("santos-2014", "inflacion", [6.77, 5.75, 4.09, 3.18]),
		desempleo: makeSeriesEntry("santos-2014", "desempleo", [8.9, 9.2, 9.4, 9.7]),
		pib: makeSeriesEntry("santos-2014", "pib", [3.0, 2.1, 1.4, 2.6]),
		dolar: makeSeriesEntry("santos-2014", "dolar", [3149.47, 3000.71, 2984.0, 3249.75], {
			seriesName: "TRM cierre de año (31 de diciembre)",
		}),
		salario_minimo: makeSeriesEntry("santos-2014", "salario_minimo", [null, null, null, 2.72], {
			methodologyNote:
				"Año 4 registra el margen real de 2018 (+2,72 pts: alza 5,90% vs IPC 3,18%).",
		}),
		tasa_politica: makeSeriesEntry("santos-2014", "tasa_politica", [5.75, 7.75, 4.75, 4.25], {
			seriesName: "Tasa de intervención de política monetaria (cierre diciembre)",
		}),
	},
	"duque-2018": {
		inflacion: makeSeriesEntry("duque-2018", "inflacion", [3.8, 1.61, 5.62, 13.12], {
			methodologyNote:
				"Serie anual diciembre–diciembre (2022 cerró en 13,12%; el corte constitucional de agosto de 2022 fue 10,84%).",
		}),
		desempleo: makeSeriesEntry("duque-2018", "desempleo", [10.5, 15.9, 13.8, 11.2]),
		pib: makeSeriesEntry("duque-2018", "pib", [3.2, -7.2, 10.8, 7.3], {
			methodologyNote:
				"Cuentas Nacionales DANE; 2020 refleja la caída de pandemia (-7,2% en serie inicial; -6,8% tras revisión posterior).",
		}),
		dolar: makeSeriesEntry("duque-2018", "dolar", [3277.14, 3432.5, 3981.16, 4810.2], {
			seriesName: "TRM cierre de año (31 de diciembre)",
		}),
		salario_minimo: makeSeriesEntry("duque-2018", "salario_minimo", [null, null, null, -3.05], {
			methodologyNote:
				"Año 4 registra el margen real de 2022 (-3,05 pts: alza 10,07% vs IPC 13,12%).",
		}),
		tasa_politica: makeSeriesEntry("duque-2018", "tasa_politica", [4.25, 1.75, 3.0, 12.0], {
			seriesName: "Tasa de intervención de política monetaria (cierre diciembre)",
		}),
	},
	"petro-2022": {
		inflacion: makeSeriesEntry("petro-2022", "inflacion", [9.28, 5.2, 5.1, 6.24], {
			methodologyNote:
				"2023–2025 corresponden a cierres diciembre; 2026 corresponde al corte constitucional de agosto de 2026 (6,24%).",
		}),
		desempleo: makeSeriesEntry("petro-2022", "desempleo", [10.2, 10.2, 8.9, null], {
			methodologyNote:
				"2023–2025 corresponden a promedios anuales GEIH; 2026 permanece sin dato comparable hasta cerrar el año calendario.",
		}),
		pib: makeSeriesEntry("petro-2022", "pib", [0.6, 1.7, 2.6, null], {
			methodologyNote:
				"2023–2025 corresponden a crecimientos anuales DANE; 2026 permanece sin dato comparable hasta el cierre anual.",
		}),
		dolar: makeSeriesEntry("petro-2022", "dolar", [3822.05, 4409.15, null, 3157.43], {
			methodologyNote:
				"2023 y 2024 corresponden a TRM cierre diciembre; 2025 sin corte de diciembre incluido; 2026 corresponde al 7 de agosto ($3.157,43).",
		}),
		salario_minimo: makeSeriesEntry("petro-2022", "salario_minimo", [6.72, 6.87, 4.4, null], {
			methodologyNote:
				"Margen real anual (aumento nominal menos IPC): 2023 (+6,72 pts), 2024 (+6,87 pts) y 2025 (+4,40 pts); 2026 espera cierre de IPC.",
		}),
		tasa_politica: makeSeriesEntry("petro-2022", "tasa_politica", [13.0, 9.5, null, 11.25], {
			methodologyNote:
				"2023 y 2024 muestran cierre de diciembre; 2025 sin dato en este corte; 2026 muestra el corte de agosto (11,25%).",
		}),
	},
	"espriella-2026": {
		inflacion: makeSeriesEntry("espriella-2026", "inflacion", [6.62, null, null, null], {
			status: "provisional",
			methodologyNote:
				"Gobierno en curso: año 1 muestra el corte provisional de noviembre de 2026 (6,62%); años 2–4 aún no existen.",
		}),
		desempleo: makeSeriesEntry("espriella-2026", "desempleo", [null, null, null, null]),
		pib: makeSeriesEntry("espriella-2026", "pib", [null, null, null, null]),
		dolar: makeSeriesEntry("espriella-2026", "dolar", [3459.43, null, null, null], {
			status: "provisional",
			methodologyNote:
				"Gobierno en curso: año 1 muestra el corte provisional del 18 de diciembre de 2026 ($3.459,43); años 2–4 sin dato.",
		}),
		salario_minimo: makeSeriesEntry("espriella-2026", "salario_minimo", [null, null, null, null]),
		tasa_politica: makeSeriesEntry("espriella-2026", "tasa_politica", [12.5, null, null, null], {
			status: "provisional",
			methodologyNote:
				"Gobierno en curso: año 1 muestra la decisión de diciembre de 2026 (12,50%); años 2–4 sin dato.",
		}),
	},
};

export interface ExternalShock {
	id: string;
	year: number;
	periodLabel: string;
	mandates: MandateSlug[];
	yearIndexByMandate: Partial<Record<MandateSlug, 1 | 2 | 3 | 4>>;
	icon: string;
	title: string;
	summary: string;
}

export const EXTERNAL_SHOCKS: ExternalShock[] = [
	{
		id: "crisis-1999",
		year: 1999,
		periodLabel: "1999",
		mandates: ["pastrana-1998"],
		yearIndexByMandate: { "pastrana-1998": 1 },
		icon: "📉",
		title: "Crisis financiera y fin de banda (1999)",
		summary:
			"Contracción del PIB de -4,2%, colapso del sistema UPAC y abandono de la banda cambiaria tras la crisis asiática y rusa.",
	},
	{
		id: "crisis-global-2008",
		year: 2008,
		periodLabel: "2008–2009",
		mandates: ["uribe-2006"],
		yearIndexByMandate: { "uribe-2006": 2 },
		icon: "🏦",
		title: "Crisis financiera global (2008–2009)",
		summary:
			"Quiebra de Lehman Brothers y recesión mundial que frenaron el PIB colombiano de 6,7% en 2007 a 1,1% en 2009.",
	},
	{
		id: "choque-petrolero-2014",
		year: 2014,
		periodLabel: "2014–2016",
		mandates: ["santos-2014"],
		yearIndexByMandate: { "santos-2014": 1 },
		icon: "🛢️",
		title: "Desplome del petróleo (2014–2016)",
		summary:
			"Caída del crudo de más de US$100 a menos de US$35, reduciendo ingresos fiscales y disparando el dólar.",
	},
	{
		id: "el-nino-2016",
		year: 2016,
		periodLabel: "2015–2016",
		mandates: ["santos-2014"],
		yearIndexByMandate: { "santos-2014": 2 },
		icon: "☀️",
		title: "Fenómeno de El Niño (2015–2016)",
		summary:
			"Sequía prolongada que encareció alimentos y energía eléctrica, llevando la inflación a 6,77% en 2015 y la tasa BanRep a 7,75%.",
	},
	{
		id: "pandemia-covid-2020",
		year: 2020,
		periodLabel: "2020–2021",
		mandates: ["duque-2018"],
		yearIndexByMandate: { "duque-2018": 2 },
		icon: "🦠",
		title: "Pandemia de COVID-19 (2020–2021)",
		summary:
			"Cierres sanitarios globales que provocaron caída histórica del PIB (-7,2%), desempleo de 15,9% y aumento del gasto de emergencia.",
	},
	{
		id: "guerra-ucrania-2022",
		year: 2022,
		periodLabel: "2022",
		mandates: ["duque-2018", "petro-2022"],
		yearIndexByMandate: { "duque-2018": 4, "petro-2022": 1 },
		icon: "🌾",
		title: "Guerra en Ucrania y choque de insumos (2022)",
		summary:
			"Alza mundial de fertilizantes, cereales y energía que presionó la inflación colombiana por encima del 13% al cierre de 2022.",
	},
	{
		id: "alza-tasas-2022",
		year: 2022,
		periodLabel: "2022–2023",
		mandates: ["duque-2018", "petro-2022"],
		yearIndexByMandate: { "duque-2018": 4, "petro-2022": 1 },
		icon: "🏦",
		title: "Alza global de tasas de interés (2022–2023)",
		summary:
			"Endurecimiento acelerado de la Reserva Federal y bancos centrales para frenar la inflación mundial, encareciendo el crédito.",
	},
];

export interface ClassicDuel {
	id: string;
	blue: MandateSlug;
	red: MandateSlug;
	title: string;
	subtitle: string;
	windowMode?: WindowMode;
}

export const CLASSIC_DUELS: ClassicDuel[] = [
	{
		id: "gaviria-vs-samper",
		blue: "gaviria-1990",
		red: "samper-1994",
		title: "Gaviria vs Samper",
		subtitle: "Apertura económica frente a la crisis política y tasas altas de los 90.",
	},
	{
		id: "uribe-i-vs-santos-i",
		blue: "uribe-2002",
		red: "santos-2010",
		title: "Uribe I vs Santos I",
		subtitle: "Despegue minero y seguridad frente a consolidación y regla fiscal.",
	},
	{
		id: "uribe-ii-vs-santos-ii",
		blue: "uribe-2006",
		red: "santos-2014",
		title: "Uribe II vs Santos II",
		subtitle: "Crisis financiera de 2008 frente al desplome petrolero de 2014.",
	},
	{
		id: "duque-vs-petro",
		blue: "duque-2018",
		red: "petro-2022",
		title: "Duque vs Petro",
		subtitle: "Pandemia y rebote frente a desmonte del FEPC y caída de inflación.",
	},
	{
		id: "petro-vs-espriella",
		blue: "petro-2022",
		red: "espriella-2026",
		title: "Petro vs De la Espriella",
		subtitle: "Cuatrienio 2022–2026 frente al gobierno en curso (con corte provisional).",
		windowMode: "full",
	},
];

export interface DailyDuel {
	dateKey: string;
	blue: MandateSummary;
	red: MandateSummary;
	url: string;
}

function getBogotaDateKey(date: Date): string {
	const bogotaMs = date.getTime() - 5 * 60 * 60 * 1000;
	return new Date(bogotaMs).toISOString().slice(0, 10);
}

function hashString(input: string): number {
	let hash = 2166136261;
	for (let i = 0; i < input.length; i += 1) {
		hash ^= input.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
}

export function getDuelOfTheDay(date: Date = new Date()): DailyDuel {
	const dateKey = getBogotaDateKey(date);
	const pairs: Array<[MandateSummary, MandateSummary]> = [];
	for (const blue of MANDATES) {
		for (const red of MANDATES) {
			if (blue.slug !== red.slug) {
				pairs.push([blue, red]);
			}
		}
	}
	const idx = hashString(dateKey) % pairs.length;
	const [blue, red] = pairs[idx];
	return {
		dateKey,
		blue,
		red,
		url: buildDuelUrl({ blue: blue.slug, red: red.slug }),
	};
}

export interface RankedMandate {
	rank: number | null;
	mandate: MandateSummary;
	record: MandateIndicatorRecord;
	value: number | null;
}

export interface IndicatorRankingResult {
	indicator: IndicatorDef;
	windowMode: WindowMode;
	ranked: RankedMandate[];
	unavailable: RankedMandate[];
}

export function getIndicatorRanking(
	indicatorId: IndicatorId,
	windowMode: WindowMode = "full",
): IndicatorRankingResult {
	const indicator = getIndicatorById(indicatorId);
	const available: RankedMandate[] = [];
	const unavailable: RankedMandate[] = [];

	for (const mandate of MANDATES) {
		const record = getMandateRecord(mandate.slug, indicator.id, windowMode);
		if (record.status === "unavailable" || record.value === null) {
			unavailable.push({
				rank: null,
				mandate,
				record,
				value: null,
			});
		} else {
			available.push({
				rank: null,
				mandate,
				record,
				value: record.value,
			});
		}
	}

	available.sort((a, b) => {
		const va = a.value as number;
		const vb = b.value as number;
		if (va !== vb) {
			return indicator.direction === "lower-is-better" ? va - vb : vb - va;
		}
		return a.mandate.inaugurationDate.localeCompare(b.mandate.inaugurationDate);
	});

	const ranked = available.map((entry, idx) => ({
		...entry,
		rank: idx + 1,
	}));

	return {
		indicator,
		windowMode,
		ranked,
		unavailable,
	};
}

export function getShocksForMandate(slug: MandateSlug): ExternalShock[] {
	return EXTERNAL_SHOCKS.filter((shock) => shock.mandates.includes(slug));
}

export function getMandateSeriesSummary(slug: MandateSlug) {
	return {
		mandate: getMandateBySlug(slug),
		series: ANNUAL_SERIES[slug],
		shocks: getShocksForMandate(slug),
	};
}
