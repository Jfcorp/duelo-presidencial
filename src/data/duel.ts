import { MANDATES, type MandateSlug, type MandateSummary } from "./mandates.ts";

/**
 * Official auditable dataset for Colombia's 12 presidential mandates (1982–present).
 * Every figure is traced to an official institution, series name, URL, and cutoff date.
 * Series without official coverage or without a closed annual/constitutional cut are
 * explicitly marked `unavailable` (value: null) — never estimated or fabricated.
 */
export const IS_DEMO_DATA = false;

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

export type DataStatus = "verified" | "provisional" | "methodology-break" | "unavailable";

export type WindowMode = "full" | "equal-window";

export type ComparisonMode = "raw" | "era-normalized";

export const ONGOING_WINDOW_DAYS = 133;

export type CutoffBasis = "aug-to-aug" | "dec-to-dec" | "dec-to-aug" | "aug-to-latest";

export interface DataStatusMeta {
	status: DataStatus;
	label: string;
	shortLabel: string;
}

const DATA_STATUS_META: Record<DataStatus, DataStatusMeta> = {
	verified: {
		status: "verified",
		label: "Definitivo",
		shortLabel: "Definitivo",
	},
	provisional: {
		status: "provisional",
		label: "Provisional",
		shortLabel: "Provisional",
	},
	"methodology-break": {
		status: "methodology-break",
		label: "Empalmado",
		shortLabel: "Empalmado",
	},
	unavailable: {
		status: "unavailable",
		label: "Sin dato comparable",
		shortLabel: "Sin dato",
	},
};

export function getDataStatusMeta(status: DataStatus): DataStatusMeta {
	return DATA_STATUS_META[status];
}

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

export interface MandateIndicatorBaseRecord {
	status: DataStatus;
	/** Net variation: delivered - received (or % change for price levels like TRM and gasolina). */
	value: number | null;
	startValue?: number | null;
	endValue?: number | null;
	institution: string;
	seriesName: string;
	sourceUrl: string;
	cutoffDate: string;
	cutoffBasis?: CutoffBasis;
	methodologyNote?: string;
	/** Plain-language explanation (max 2 sentences): WHAT happened and WHY. */
	explanation: string;
	/** Concise <= 3-word factual cause for summary lines. */
	shortReason: string;
}

export interface MandateIndicatorRecord extends MandateIndicatorBaseRecord {
	/** Verified ~130-day opening window slice (Aug 7 – mid-Dec of inauguration year), when available. */
	earlyWindow?: MandateIndicatorBaseRecord;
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

const SRC = {
	daneIpc: "https://www.dane.gov.co/index.php/estadisticas-por-tema/precios-y-costos/indice-de-precios-al-consumidor-ipc",
	danePib: "https://www.dane.gov.co/index.php/estadisticas-por-tema/cuentas-nacionales/cuentas-nacionales-anuales",
	daneGeih: "https://www.dane.gov.co/index.php/estadisticas-por-tema/mercado-laboral/empleo-y-desempleo",
	danePobreza: "https://www.dane.gov.co/index.php/estadisticas-por-tema/pobreza-y-condiciones-de-vida/pobreza-monetaria",
	banrepTrm: "https://www.banrep.gov.co/es/estadisticas/trm",
	banrepTasa: "https://www.banrep.gov.co/es/estadisticas/tasas-interes-politica-monetaria",
	banrepIed: "https://www.banrep.gov.co/es/estadisticas/inversion-directa",
	minTrabajo: "https://www.mintrabajo.gov.co/web/guest/empleo-y-pensiones/movilidad-y-formacion/salario-minimo",
	cregGasolina: "https://www.creg.gov.co/sectores/combustibles-liquidos",
	minHacienda: "https://www.minhacienda.gov.co/webcenter/portal/EntidadesFinancieras/pages_politicafiscal/marcofiscaldemedianoplazo",
	medLegal: "https://www.medicinalegal.gov.co/cifras-estadisticas/forensis",
	icfesPisa: "https://www.icfes.gov.co/evaluaciones-icfes/pisa",
	minCit: "https://www.mincit.gov.co/estudios-economicos/estadisticas-e-informes/informes-de-turismo",
} as const;

function unavail(
	institution: string,
	seriesName: string,
	sourceUrl: string,
	cutoffDate: string,
	methodologyNote: string,
	explanation: string,
	shortReason = "sin dato oficial",
): MandateIndicatorRecord {
	return {
		status: "unavailable",
		value: null,
		startValue: null,
		endValue: null,
		institution,
		seriesName,
		sourceUrl,
		cutoffDate,
		methodologyNote,
		explanation,
		shortReason,
	};
}

export const OFFICIAL_RESULTS: Record<MandateSlug, Record<IndicatorId, MandateIndicatorRecord>> = {
	"betancur-1982": {
		inflacion: {
			status: "verified",
			value: -7.3,
			startValue: 23.46,
			endValue: 16.16,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 1982 vs agosto 1986)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "1986-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual bajó de 23,46% en agosto de 1982 a 16,16% en agosto de 1986. La desaceleración del consumo tras la crisis financiera de 1982 moderó las alzas de precios.",
			shortReason: "menor consumo",
		},
		desempleo: {
			status: "methodology-break",
			value: 0.7,
			startValue: 13.4,
			endValue: 14.1,
			institution: "DANE / BanRep",
			seriesName: "ENH — Tasa de desempleo 7 áreas metropolitanas (1984 vs 1986)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "1986-12-31",
			methodologyNote: "Serie histórica empalmada de 7 áreas metropolitanas (ENH); la medición unificada inicia en 1984 (13,4%) frente a 1986 (14,1%).",
			explanation: "El desempleo urbano en 7 áreas subió de 13,4% en 1984 a 14,1% en 1986. El ajuste macroeconómico de mediados de los ochenta frenó la generación de empleo formal.",
			shortReason: "ajuste económico",
		},
		seguridad: unavail(
			"Medicina Legal / Policía Nacional",
			"Tasa nacional de homicidios por 100 mil hab.",
			SRC.medLegal,
			"1986-12-31",
			"Sin serie forense unificada comparable entre 1982 y 1986; solo existen estimaciones agregadas no estandarizadas.",
			"No hay una serie oficial unificada de tasa de homicidios comparable para comparar exactamente 1982 contra 1986.",
		),
		pib: {
			status: "methodology-break",
			value: 4.9,
			startValue: 0.9,
			endValue: 5.8,
			institution: "DANE / BanRep",
			seriesName: "Crecimiento anual del PIB real (series históricas empalmadas)",
			sourceUrl: SRC.danePib,
			cutoffDate: "1986-12-31",
			methodologyNote: "Empalme histórico de Cuentas Nacionales (base de la época / GRECO BanRep) entre 1982 (0,9%) y 1986 (5,8%).",
			explanation: "El crecimiento anual aceleró de 0,9% en 1982 a 5,8% en 1986. La bonanza cafetera de 1986 y nuevos proyectos minero-energéticos reactivaron la economía.",
			shortReason: "bonanza cafetera",
		},
		dolar: {
			status: "methodology-break",
			value: 203.1,
			startValue: 64.11,
			endValue: 194.3,
			institution: "Banco de la República",
			seriesName: "Tasa de cambio oficial promedio anual (régimen crawling-peg)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "1986-12-31",
			methodologyNote: "Tasa oficial administrativa previa a la TRM (vigente hasta 1991). Variación porcentual entre promedios anuales de 1982 y 1986.",
			explanation: "El dólar oficial subió 203,1% al pasar de $64,11 a $194,30 en promedio anual. El gobierno aceleró las minidevaluaciones diarias para corregir el déficit externo tras la crisis regional.",
			shortReason: "minidevaluación acelerada",
		},
		deuda: unavail("MinHacienda", "Deuda bruta GNC (% del PIB)", SRC.minHacienda, "1986-12-31", "Serie homogénea del GNC publicada desde la década de 1990.", "No existe serie oficial homogénea de deuda bruta del Gobierno Nacional Central para 1982–1986."),
		salario_minimo: {
			status: "methodology-break",
			value: -2.92,
			startValue: 5.97,
			endValue: 3.05,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "1986-12-31",
			methodologyNote: "Hasta 1983 existían salarios mínimos diferenciados; en 1984 se unificó el salario mínimo nacional.",
			explanation: "El mínimo pasó a $16.811 en 1986 y superó a la inflación en 3,05 puntos, pero su margen real bajó 2,92 puntos frente al arranque de 1982 (5,97 puntos).",
			shortReason: "menor margen real",
		},
		tasa_politica: unavail("Banco de la República", "Tasa de intervención de política monetaria", SRC.banrepTasa, "1986-12-31", "La tasa de intervención de política monetaria se creó en 1999.", "El Banco de la República no operaba con tasa de intervención de política monetaria en los años ochenta."),
		gasolina: unavail("MinMinas / CREG", "Precio promedio galón gasolina corriente", SRC.cregGasolina, "1986-12-31", "Serie de referencia unificada de la CREG disponible desde finales de los años noventa.", "No existe serie histórica unificada de precios de referencia CREG para 1982–1986."),
		pobreza: unavail("DANE", "Pobreza monetaria nacional (MESEP/GEIH)", SRC.danePobreza, "1986-12-31", "Serie oficial comparable de pobreza monetaria inicia en 2002.", "El DANE no cuenta con serie comparable de pobreza monetaria nacional para el periodo 1982–1986."),
		ied: unavail("Banco de la República", "Balanza de Pagos — IED neta", SRC.banrepIed, "1986-12-31", "Serie estándar BPM6/Balanza de Pagos moderna consolidada desde 1994.", "La serie moderna de Balanza de Pagos de inversión extranjera directa inicia en 1994."),
		educacion: unavail("ICFES / MEN", "Pruebas PISA (promedio nacional)", SRC.icfesPisa, "1986-12-31", "Colombia ingresó a las pruebas PISA en 2006.", "Colombia no participaba aún en las evaluaciones internacionales PISA durante este cuatrienio."),
		agro: unavail("DANE", "Crecimiento PIB agropecuario (base 2015)", SRC.danePib, "1986-12-31", "Sin serie CIIU Rev. 4 base 2015 comparable para 1982–1986.", "No hay serie oficial comparable del PIB agropecuario en base 2015 para este periodo."),
		turismo: unavail("Migración Colombia / MinCIT", "Llegada de visitantes no residentes", SRC.minCit, "1986-12-31", "Registro unificado OMT de visitantes no residentes disponible desde 2010.", "No existía registro estadístico unificado de visitantes no residentes comparable con la serie actual."),
	},

	"barco-1986": {
		inflacion: {
			status: "verified",
			value: 12.82,
			startValue: 16.16,
			endValue: 28.98,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 1986 vs agosto 1990)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "1990-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual subió de 16,16% en agosto de 1986 a 28,98% en agosto de 1990. La emisión monetaria y el choque de precios agrícolas al cierre del mandato aceleraron el costo de vida.",
			shortReason: "emisión y agro",
		},
		desempleo: {
			status: "methodology-break",
			value: -3.8,
			startValue: 14.1,
			endValue: 10.3,
			institution: "DANE / BanRep",
			seriesName: "ENH — Tasa de desempleo 7 áreas metropolitanas",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "1990-12-31",
			methodologyNote: "Serie histórica de 7 áreas metropolitanas (ENH), previa a la cobertura nacional GEIH.",
			explanation: "El desempleo urbano en 7 áreas bajó 3,8 puntos, de 14,1% en 1986 a 10,3% en 1990. La recuperación industrial y exportadora redujo la desocupación.",
			shortReason: "rebote industrial",
		},
		seguridad: unavail("Medicina Legal / Policía Nacional", "Tasa nacional de homicidios", SRC.medLegal, "1990-12-31", "Sin serie forense unificada comparable entre 1986 y 1990.", "Aunque la violencia del narcotráfico escaló con fuerza, no hay serie forense unificada exacta para comparar el cambio neto."),
		pib: {
			status: "methodology-break",
			value: -1.5,
			startValue: 5.8,
			endValue: 4.3,
			institution: "DANE / BanRep",
			seriesName: "Crecimiento anual del PIB real (series históricas empalmadas)",
			sourceUrl: SRC.danePib,
			cutoffDate: "1990-12-31",
			methodologyNote: "Empalme histórico de Cuentas Nacionales (GRECO BanRep / DANE) entre 1986 (5,8%) y 1990 (4,3%).",
			explanation: "El crecimiento pasó de 5,8% en 1986 a 4,3% en 1990. Tras el fin de la bonanza cafetera, la economía mantuvo expansión moderada al inicio de la apertura.",
			shortReason: "fin bonanza cafetera",
		},
		dolar: {
			status: "methodology-break",
			value: 158.6,
			startValue: 194.3,
			endValue: 502.4,
			institution: "Banco de la República",
			seriesName: "Tasa de cambio oficial promedio anual",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "1990-12-31",
			methodologyNote: "Tasa oficial administrativa previa a la TRM (crawling-peg).",
			explanation: "El dólar oficial subió 158,6%, pasando de $194,30 a $502,40 en promedio anual. El Banco de la República mantuvo devaluaciones constantes para sostener las exportaciones no tradicionales.",
			shortReason: "devaluación gradual",
		},
		deuda: unavail("MinHacienda", "Deuda bruta GNC (% del PIB)", SRC.minHacienda, "1990-12-31", "Serie homogénea disponible desde 1994.", "No existe serie oficial homogénea de deuda bruta del GNC para 1986–1990."),
		salario_minimo: {
			status: "verified",
			value: -9.41,
			startValue: 3.05,
			endValue: -6.36,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "1990-12-31",
			explanation: "El salario mínimo llegó a $41.025 en 1990, pero su aumento (26%) quedó 6,36 puntos por debajo de la inflación (32,36%). El repunte de precios erosionó el poder de compra frente a 1986.",
			shortReason: "inflación alta",
		},
		tasa_politica: unavail("Banco de la República", "Tasa de política monetaria", SRC.banrepTasa, "1990-12-31", "Instrumento creado en 1999.", "No existía tasa de intervención de política monetaria antes de 1999."),
		gasolina: unavail("MinMinas / CREG", "Precio galón gasolina corriente", SRC.cregGasolina, "1990-12-31", "Serie de referencia CREG disponible desde finales de los años noventa.", "No hay serie oficial CREG comparable para 1986–1990."),
		pobreza: unavail("DANE", "Pobreza monetaria nacional", SRC.danePobreza, "1990-12-31", "Serie comparable disponible desde 2002.", "No existe serie comparable de pobreza monetaria nacional para 1986–1990."),
		ied: unavail("Banco de la República", "Balanza de Pagos — IED neta", SRC.banrepIed, "1990-12-31", "Serie estándar consolidada desde 1994.", "No existe serie comparable de Balanza de Pagos de IED para 1986–1990."),
		educacion: unavail("ICFES / MEN", "Pruebas PISA", SRC.icfesPisa, "1990-12-31", "Colombia ingresó a PISA en 2006.", "Colombia no participaba en las pruebas PISA en este periodo."),
		agro: unavail("DANE", "PIB agropecuario", SRC.danePib, "1990-12-31", "Sin serie base 2015 comparable para 1986–1990.", "No hay serie oficial comparable del PIB agropecuario en base 2015 para este cuatrienio."),
		turismo: unavail("Migración Colombia / MinCIT", "Visitantes no residentes", SRC.minCit, "1990-12-31", "Serie unificada disponible desde 2010.", "No existía registro oficial comparable de visitantes no residentes."),
	},

	"gaviria-1990": {
		inflacion: {
			status: "verified",
			value: -6.63,
			startValue: 28.98,
			endValue: 22.35,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 1990 vs agosto 1994)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "1994-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual cayó de 28,98% en agosto de 1990 a 22,35% en agosto de 1994. La Constitución de 1991 dio independencia al Banco de la República para frenar la emisión y bajar los precios.",
			shortReason: "autonomía BanRep",
		},
		desempleo: {
			status: "methodology-break",
			value: -2.4,
			startValue: 10.3,
			endValue: 7.9,
			institution: "DANE / BanRep",
			seriesName: "ENH — Tasa de desempleo 7 áreas metropolitanas",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "1994-12-31",
			methodologyNote: "Serie histórica de 7 áreas metropolitanas (ENH), previa a la cobertura nacional GEIH.",
			explanation: "El desempleo urbano en 7 áreas bajó 2,4 puntos, de 10,3% en 1990 a 7,9% en 1994. El auge de la construcción y el inicio de la apertura impulsaron el empleo.",
			shortReason: "auge construcción",
		},
		seguridad: {
			status: "methodology-break",
			value: 2.1,
			startValue: 75.0,
			endValue: 77.1,
			institution: "Policía Nacional / DANE",
			seriesName: "Tasa de homicidios por 100 mil hab. (serie histórica DIJIN/UNODC)",
			sourceUrl: SRC.medLegal,
			cutoffDate: "1994-12-31",
			methodologyNote: "Serie histórica consolidada Policía Nacional / DANE, previa al estándar Forensis unificado.",
			explanation: "La tasa de homicidios pasó de 75,0 en 1990 a 77,1 en 1994. La guerra contra los carteles del narcotráfico mantuvo la violencia en máximos históricos.",
			shortReason: "guerra narcotráfico",
		},
		pib: {
			status: "verified",
			value: 0.8,
			startValue: 4.3,
			endValue: 5.1,
			institution: "DANE / BanRep",
			seriesName: "Crecimiento anual del PIB real",
			sourceUrl: SRC.danePib,
			cutoffDate: "1994-12-31",
			explanation: "El crecimiento económico subió de 4,3% en 1990 a 5,1% en 1994. La apertura económica y el auge de la construcción impulsaron la actividad productiva.",
			shortReason: "apertura y construcción",
		},
		dolar: {
			status: "methodology-break",
			value: 61.6,
			startValue: 502.4,
			endValue: 811.91,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "Tasa oficial (1990) a TRM (1994)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "1994-08-07",
			methodologyNote: "Empalme por cambio de régimen: tasa oficial promedio de 1990 ($502,40) frente a TRM certificada del 7 ago 1994 ($811,91), creada en nov 1991.",
			explanation: "El dólar subió 61,6% al pasar de la tasa oficial de 1990 a $811,91 en agosto de 1994. El nuevo régimen de banda cambiaria y la entrada de capitales moderaron la devaluación.",
			shortReason: "banda cambiaria",
		},
		deuda: unavail("MinHacienda", "Deuda bruta GNC (% del PIB)", SRC.minHacienda, "1994-12-31", "Serie consolidada inicia en 1994 (~30,1% del PIB); sin dato comparable para 1990.", "No hay dato comparable de deuda del GNC para 1990 que permita medir el cambio neto."),
		salario_minimo: {
			status: "verified",
			value: 4.87,
			startValue: -6.36,
			endValue: -1.49,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "1994-12-31",
			explanation: "El mínimo subió a $98.700 y redujo su rezago frente a la inflación de -6,36 a -1,49 puntos. La caída de la inflación ayudó a frenar la pérdida de poder adquisitivo.",
			shortReason: "menor inflación",
		},
		tasa_politica: unavail("Banco de la República", "Tasa de política monetaria", SRC.banrepTasa, "1994-12-31", "Instrumento creado en 1999.", "El Banco de la República aún no utilizaba la tasa de intervención de política monetaria."),
		gasolina: unavail("MinMinas / CREG", "Precio galón gasolina corriente", SRC.cregGasolina, "1994-12-31", "Serie de referencia CREG disponible desde finales de los noventa.", "No existe serie oficial CREG comparable para 1990–1994."),
		pobreza: unavail("DANE", "Pobreza monetaria nacional", SRC.danePobreza, "1994-12-31", "Serie comparable disponible desde 2002.", "No existe serie comparable de pobreza monetaria nacional para 1990–1994."),
		ied: unavail("Banco de la República", "Balanza de Pagos — IED neta", SRC.banrepIed, "1994-12-31", "Serie estándar inicia en 1994 (US$1.579 millones); sin dato comparable de 1990.", "La serie estándar de inversión extranjera directa inicia en 1994, sin cifra homologada para 1990."),
		educacion: unavail("ICFES / MEN", "Pruebas PISA", SRC.icfesPisa, "1994-12-31", "Colombia ingresó a PISA en 2006.", "Colombia no participaba en las pruebas PISA durante este gobierno."),
		agro: unavail("DANE", "PIB agropecuario", SRC.danePib, "1994-12-31", "Sin serie base 2015 comparable para 1990–1994.", "No hay serie comparable del PIB agropecuario en base 2015 para este cuatrienio."),
		turismo: unavail("Migración Colombia / MinCIT", "Visitantes no residentes", SRC.minCit, "1994-12-31", "Serie unificada disponible desde 2010.", "No existía registro oficial comparable de visitantes no residentes."),
	},

	"samper-1994": {
		inflacion: {
			status: "verified",
			value: -3.41,
			startValue: 22.35,
			endValue: 18.94,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 1994 vs agosto 1998)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "1998-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual bajó de 22,35% en agosto de 1994 a 18,94% en agosto de 1998. El Banco de la República mantuvo tasas de interés altas que enfriaron el gasto y los precios.",
			shortReason: "tasas altas",
		},
		desempleo: {
			status: "methodology-break",
			value: 7.5,
			startValue: 7.9,
			endValue: 15.4,
			institution: "DANE / BanRep",
			seriesName: "ENH — Tasa de desempleo 7 áreas metropolitanas",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "1998-12-31",
			methodologyNote: "Serie histórica de 7 áreas metropolitanas (ENH), previa a la cobertura nacional GEIH.",
			explanation: "El desempleo urbano en 7 áreas saltó 7,5 puntos, de 7,9% en 1994 a 15,4% en 1998. El frenazo económico y las altas tasas de interés destruyeron empleo urbano.",
			shortReason: "frenazo y tasas",
		},
		seguridad: {
			status: "methodology-break",
			value: -16.0,
			startValue: 77.1,
			endValue: 61.1,
			institution: "Policía Nacional / DANE",
			seriesName: "Tasa de homicidios por 100 mil hab. (serie histórica DIJIN/UNODC)",
			sourceUrl: SRC.medLegal,
			cutoffDate: "1998-12-31",
			methodologyNote: "Serie histórica consolidada Policía Nacional / DANE, previa al estándar Forensis unificado.",
			explanation: "La tasa de homicidios bajó de 77,1 en 1994 a 61,1 en 1998. La caída de los grandes carteles y controles en las principales ciudades redujeron el pico urbano.",
			shortReason: "menor violencia urbana",
		},
		pib: {
			status: "verified",
			value: -4.5,
			startValue: 5.1,
			endValue: 0.6,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real",
			sourceUrl: SRC.danePib,
			cutoffDate: "1998-12-31",
			explanation: "El crecimiento se frenó de 5,1% en 1994 a apenas 0,6% en 1998. Las altas tasas de interés, la crisis política y el choque financiero internacional golpearon la economía.",
			shortReason: "crisis y tasas",
		},
		dolar: {
			status: "verified",
			value: 68.1,
			startValue: 811.91,
			endValue: 1364.9,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "1998-08-07",
			explanation: "El dólar subió 68,1%, pasando de $811,91 en agosto de 1994 a $1.364,90 en agosto de 1998. La incertidumbre política y la salida de capitales presionaron la banda cambiaria.",
			shortReason: "salida de capitales",
		},
		deuda: {
			status: "verified",
			value: 5.4,
			startValue: 30.1,
			endValue: 35.5,
			institution: "MinHacienda / BanRep",
			seriesName: "Deuda bruta GNC (% del PIB)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "1998-12-31",
			explanation: "La deuda del Gobierno subió de 30,1% a 35,5% del PIB. El mayor gasto público y la desaceleración económica aumentaron el déficit fiscal.",
			shortReason: "mayor gasto",
		},
		salario_minimo: {
			status: "verified",
			value: 3.29,
			startValue: -1.49,
			endValue: 1.8,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "1998-12-31",
			explanation: "El mínimo subió a $203.826 y pasó a ganarle 1,8 puntos a la inflación en 1998. Los ajustes decretados por el gobierno superaron el descenso gradual del IPC.",
			shortReason: "ajuste sobre IPC",
		},
		tasa_politica: unavail("Banco de la República", "Tasa de política monetaria", SRC.banrepTasa, "1998-12-31", "La tasa de intervención se formalizó en 1999.", "La serie oficial de tasa de intervención del Banco de la República comienza en 1999."),
		gasolina: unavail("MinMinas / CREG", "Precio galón gasolina corriente", SRC.cregGasolina, "1998-12-31", "Serie de referencia CREG disponible desde 2002.", "No existe serie oficial CREG comparable para 1994–1998."),
		pobreza: unavail("DANE", "Pobreza monetaria nacional", SRC.danePobreza, "1998-12-31", "Serie comparable disponible desde 2002.", "No existe serie comparable de pobreza monetaria nacional para 1994–1998."),
		ied: {
			status: "verified",
			value: 69.5,
			startValue: 1579,
			endValue: 2677,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "1998-12-31",
			explanation: "La inversión extranjera directa creció 69,5%, pasando de US$1.579 a US$2.677 millones. Privatizaciones eléctricas y proyectos petroleros sostuvieron la entrada de capitales.",
			shortReason: "privatizaciones y crudo",
		},
		educacion: unavail("ICFES / MEN", "Pruebas PISA", SRC.icfesPisa, "1998-12-31", "Colombia ingresó a PISA en 2006.", "Colombia no participaba en las pruebas PISA en este cuatrienio."),
		agro: unavail("DANE", "PIB agropecuario", SRC.danePib, "1998-12-31", "Sin serie base 2015 comparable para 1994–1998.", "No hay serie comparable del PIB agropecuario en base 2015 para este periodo."),
		turismo: unavail("Migración Colombia / MinCIT", "Visitantes no residentes", SRC.minCit, "1998-12-31", "Serie unificada disponible desde 2010.", "No existía registro oficial comparable de visitantes no residentes."),
	},

	"pastrana-1998": {
		inflacion: {
			status: "verified",
			value: -12.96,
			startValue: 18.94,
			endValue: 5.98,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 1998 vs agosto 2002)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2002-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual cayó de 18,94% en agosto de 1998 a 5,98% en agosto de 2002, logrando un dígito. La recesión de 1999 desplomó la demanda y consolidó las metas del Banco de la República.",
			shortReason: "recesión y metas",
		},
		desempleo: {
			status: "methodology-break",
			value: 0.2,
			startValue: 15.4,
			endValue: 15.6,
			institution: "DANE / BanRep",
			seriesName: "ENH / ECH empalmada — Tasa de desempleo 7 áreas",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2002-12-31",
			methodologyNote: "Empalme urbano de 7 áreas metropolitanas (ENH 1998 vs ECH 2002), previo a la serie nacional GEIH.",
			explanation: "El desempleo urbano en 7 áreas cerró en 15,6% en 2002 frente a 15,4% en 1998. Tras tocar picos históricos en la crisis de 1999–2000, la recuperación laboral fue lenta.",
			shortReason: "secuela recesión",
		},
		seguridad: {
			status: "methodology-break",
			value: 9.3,
			startValue: 61.1,
			endValue: 70.4,
			institution: "Policía Nacional / DANE",
			seriesName: "Tasa de homicidios por 100 mil hab. (serie histórica DIJIN/UNODC)",
			sourceUrl: SRC.medLegal,
			cutoffDate: "2002-12-31",
			methodologyNote: "Serie histórica consolidada Policía Nacional / DANE, previa al estándar Forensis unificado.",
			explanation: "La tasa de homicidios subió de 61,1 en 1998 a 70,4 en 2002. El fracaso de los diálogos del Caguán y la expansión de guerrillas y paramilitares agravaron el conflicto.",
			shortReason: "escalada conflicto",
		},
		pib: {
			status: "verified",
			value: 0.9,
			startValue: 0.6,
			endValue: 1.5,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real (base 2015)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2002-12-31",
			explanation: "El crecimiento pasó de 0,6% en 1998 a 1,5% en 2002 tras superar la recesión de 1999 (-4,2%). El acuerdo con el FMI y el rescate financiero estabilizaron la economía al cierre.",
			shortReason: "salida de recesión",
		},
		dolar: {
			status: "verified",
			value: 95.7,
			startValue: 1364.9,
			endValue: 2670.61,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2002-08-07",
			explanation: "El dólar se disparó 95,7%, de $1.364,90 en agosto de 1998 a $2.670,61 en agosto de 2002. El abandono de la banda cambiaria en 1999 y la crisis de fin de siglo depreciaron el peso.",
			shortReason: "fin banda cambiaria",
		},
		deuda: {
			status: "verified",
			value: 13.7,
			startValue: 35.5,
			endValue: 49.2,
			institution: "MinHacienda / BanRep",
			seriesName: "Deuda bruta GNC (% del PIB)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "2002-12-31",
			explanation: "La deuda pública saltó de 35,5% a 49,2% del PIB. La caída del recaudo en la recesión de 1999, el rescate bancario y la subida del dólar dispararon el endeudamiento.",
			shortReason: "rescate bancario",
		},
		salario_minimo: {
			status: "verified",
			value: -0.79,
			startValue: 1.8,
			endValue: 1.01,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "2002-12-31",
			explanation: "El salario mínimo pasó a $309.000, pero su margen real frente a la inflación bajó de 1,80 a 1,01 puntos. La recesión limitó los aumentos salariales reales.",
			shortReason: "recesión previa",
		},
		tasa_politica: {
			status: "methodology-break",
			value: -7.25,
			startValue: 12.0,
			endValue: 4.75,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2002-08-31",
			methodologyNote: "Serie inicia en diciembre de 1999 (12,00%) frente a agosto de 2002 (4,75%).",
			explanation: "La tasa de referencia bajó de 12,00% en 1999 a 4,75% en agosto de 2002. El Banco de la República recortó el costo del crédito para reactivar la economía tras la recesión.",
			shortReason: "recorte poscrisis",
		},
		gasolina: unavail("MinMinas / CREG", "Precio galón gasolina corriente", SRC.cregGasolina, "2002-12-31", "Serie de referencia CREG inicia en 2002 ($3.533/galón), sin dato comparable para 1998.", "No existe serie comparable CREG para 1998 que permita calcular la variación hasta 2002."),
		pobreza: unavail("DANE", "Pobreza monetaria nacional (MESEP)", SRC.danePobreza, "2002-12-31", "Serie comparable MESEP inicia en 2002 (49,4%), sin dato comparable de 1998.", "La serie oficial comparable de pobreza monetaria comienza en 2002, sin punto de partida homogéneo en 1998."),
		ied: {
			status: "verified",
			value: -20.3,
			startValue: 2677,
			endValue: 2134,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "2002-12-31",
			explanation: "La inversión extranjera cayó 20,3%, de US$2.677 a US$2.134 millones. El deterioro del orden público y la recesión frenaron la llegada de capitales.",
			shortReason: "recesión y conflicto",
		},
		educacion: unavail("ICFES / MEN", "Pruebas PISA", SRC.icfesPisa, "2002-12-31", "Colombia ingresó a PISA en 2006.", "Colombia no participaba aún en las pruebas PISA durante este mandato."),
		agro: unavail("DANE", "PIB agropecuario (base 2015)", SRC.danePib, "2002-12-31", "Sin dato comparable de 1998 en base 2015.", "No hay dato oficial comparable de 1998 en base 2015 para medir el cambio neto."),
		turismo: unavail("Migración Colombia / MinCIT", "Visitantes no residentes", SRC.minCit, "2002-12-31", "Serie unificada disponible desde 2010.", "No existía registro oficial comparable de visitantes no residentes."),
	},

	"uribe-2002": {
		inflacion: {
			status: "verified",
			value: -1.26,
			startValue: 5.98,
			endValue: 4.72,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 2002 vs agosto 2006)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2006-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual bajó de 5,98% en agosto de 2002 a 4,72% en agosto de 2006. La revaluación del peso abarató importaciones y ayudó al Banco de la República a anclar los precios.",
			shortReason: "peso más fuerte",
		},
		desempleo: {
			status: "methodology-break",
			value: -2.1,
			startValue: 15.1,
			endValue: 13.0,
			institution: "DANE",
			seriesName: "Tasa de desocupación promedio anual (ECH/GEIH empalmada)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2006-12-31",
			methodologyNote: "Transición de ECH a GEIH en julio de 2006, empalmada por el DANE bajo marco censal.",
			explanation: "El desempleo bajó 2,1 puntos, de 15,1% en 2002 a 13,0% en 2006. El mayor crecimiento económico y la reforma laboral de 2002 impulsaron la contratación.",
			shortReason: "mayor crecimiento",
		},
		seguridad: {
			status: "methodology-break",
			value: -29.5,
			startValue: 70.4,
			endValue: 40.9,
			institution: "Policía Nacional / DANE",
			seriesName: "Tasa de homicidios por 100 mil hab. (serie histórica DIJIN/UNODC)",
			sourceUrl: SRC.medLegal,
			cutoffDate: "2006-12-31",
			methodologyNote: "Serie histórica consolidada Policía Nacional / DANE, previa al estándar Forensis unificado.",
			explanation: "La tasa de homicidios cayó 29,5 puntos, de 70,4 en 2002 a 40,9 en 2006. La Seguridad Democrática, el aumento del pie de fuerza y la desmovilización de las AUC redujeron la violencia.",
			shortReason: "Seguridad Democrática",
		},
		pib: {
			status: "verified",
			value: 5.2,
			startValue: 1.5,
			endValue: 6.7,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real (base 2015)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2006-12-31",
			explanation: "El crecimiento saltó de 1,5% en 2002 a 6,7% en 2006. La mejora en seguridad, los incentivos tributarios a la inversión y el auge de materias primas aceleraron la economía.",
			shortReason: "inversión y materias primas",
		},
		dolar: {
			status: "verified",
			value: -10.5,
			startValue: 2670.61,
			endValue: 2389.87,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2006-08-07",
			explanation: "El dólar bajó 10,5%, pasando de $2.670,61 en agosto de 2002 a $2.389,87 en agosto de 2006. La fuerte entrada de inversión extranjera y remesas apreció el peso.",
			shortReason: "entrada de divisas",
		},
		deuda: {
			status: "verified",
			value: -9.8,
			startValue: 49.2,
			endValue: 39.4,
			institution: "MinHacienda / BanRep",
			seriesName: "Deuda bruta GNC (% del PIB)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "2006-12-31",
			explanation: "La deuda pública bajó de 49,2% a 39,4% del PIB. El alto crecimiento económico, las reformas tributarias y un dólar más barato redujeron el peso de la deuda.",
			shortReason: "crecimiento y dólar",
		},
		salario_minimo: {
			status: "verified",
			value: 1.41,
			startValue: 1.01,
			endValue: 2.42,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "2006-12-31",
			explanation: "El mínimo subió a $408.000 y ganó 2,42 puntos sobre la inflación en 2006, frente a 1,01 puntos en 2002. La caída de la inflación protegió el ingreso real.",
			shortReason: "menor inflación",
		},
		tasa_politica: {
			status: "verified",
			value: 2.0,
			startValue: 4.75,
			endValue: 6.75,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria (agosto)",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2006-08-31",
			explanation: "La tasa de referencia subió de 4,75% en agosto de 2002 a 6,75% en agosto de 2006. El Banco de la República empezó a subir tasas para evitar recalentamiento ante el fuerte crecimiento.",
			shortReason: "control de demanda",
		},
		gasolina: {
			status: "verified",
			value: 75.1,
			startValue: 3533,
			endValue: 6188,
			institution: "MinMinas / CREG",
			seriesName: "Precio promedio de referencia galón gasolina corriente",
			sourceUrl: SRC.cregGasolina,
			cutoffDate: "2006-12-31",
			explanation: "El galón de gasolina subió 75,1%, de $3.533 a $6.188. El alza mundial del petróleo y el desmonte gradual del subsidio interno elevaron el precio en surtidor.",
			shortReason: "alza del crudo",
		},
		pobreza: unavail("DANE", "Pobreza monetaria (MESEP)", SRC.danePobreza, "2006-12-31", "2006 coincide con el empalme ECH–GEIH sin cifra única anual cerrada comparable con 2002 (49,4%).", "El cambio de encuesta entre 2002 y 2006 impide reportar una variación neta exacta sin sesgo de empalme."),
		ied: {
			status: "verified",
			value: 211.9,
			startValue: 2134,
			endValue: 6656,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "2006-12-31",
			explanation: "La inversión extranjera se triplicó (+211,9%), pasando de US$2.134 a US$6.656 millones. El auge petrolero y minero y la venta de grandes empresas atrajeron capitales.",
			shortReason: "auge minero petrolero",
		},
		educacion: unavail("ICFES / MEN", "Pruebas PISA", SRC.icfesPisa, "2006-12-31", "Colombia debutó en PISA en 2006 (Lectura 385, Matemáticas 370, Ciencias 388), sin medición previa en 2002.", "No hay prueba PISA de 2002 para comparar el avance frente al debut de Colombia en 2006."),
		agro: unavail("DANE", "PIB agropecuario", SRC.danePib, "2006-12-31", "Sin cifra única cerrada comparable en base 2015 entre 2002 y 2006.", "Las revisiones de base de cuentas nacionales impiden dar una variación exacta única entre 2002 y 2006."),
		turismo: unavail("Migración Colombia / MinCIT", "Visitantes no residentes", SRC.minCit, "2006-12-31", "Serie unificada disponible desde 2010.", "No existe serie homologada OMT de visitantes no residentes para 2002–2006."),
	},

	"uribe-2006": {
		inflacion: {
			status: "verified",
			value: -2.41,
			startValue: 4.72,
			endValue: 2.31,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 2006 vs agosto 2010)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2010-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual bajó de 4,72% en agosto de 2006 a 2,31% en agosto de 2010. Tras el repunte mundial de alimentos en 2008, la desaceleración global llevó los precios al rango meta.",
			shortReason: "enfriamiento global",
		},
		desempleo: {
			status: "verified",
			value: -1.6,
			startValue: 13.0,
			endValue: 11.4,
			institution: "DANE",
			seriesName: "Tasa de desocupación promedio anual (GEIH)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2010-12-31",
			explanation: "El desempleo bajó 1,6 puntos, de 13,0% en 2006 a 11,4% en 2010. La construcción, minería y servicios sostuvieron el empleo pese a la crisis internacional de 2009.",
			shortReason: "minería y obras",
		},
		seguridad: {
			status: "methodology-break",
			value: -6.4,
			startValue: 40.9,
			endValue: 34.5,
			institution: "Policía Nacional / DANE",
			seriesName: "Tasa de homicidios por 100 mil hab. (serie histórica DIJIN/UNODC)",
			sourceUrl: SRC.medLegal,
			cutoffDate: "2010-12-31",
			methodologyNote: "Serie histórica consolidada Policía Nacional / DANE (40,9 en 2006 vs 34,5 en 2010), previa a la serie Forensis usada desde 2010.",
			explanation: "La tasa de homicidios bajó 6,4 puntos, de 40,9 en 2006 a 34,5 en 2010. El repliegue guerrillero y las operaciones militares mantuvieron la reducción de muertes violentas.",
			shortReason: "repliegue armado",
		},
		pib: {
			status: "verified",
			value: -2.2,
			startValue: 6.7,
			endValue: 4.5,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real (base 2015)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2010-12-31",
			explanation: "El crecimiento pasó de 6,7% en 2006 a 4,5% en 2010 tras capear la crisis financiera mundial de 2008–2009. La recuperación petrolera y minera reactivó el ritmo al cierre.",
			shortReason: "crisis global 2009",
		},
		dolar: {
			status: "verified",
			value: -24.0,
			startValue: 2389.87,
			endValue: 1815.46,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2010-08-07",
			explanation: "El dólar cayó 24,0%, de $2.389,87 en agosto de 2006 a $1.815,46 en agosto de 2010. La bonanza petrolera y las bajas tasas en Estados Unidos inundaron el mercado de divisas.",
			shortReason: "bonanza petrolera",
		},
		deuda: {
			status: "verified",
			value: -0.4,
			startValue: 39.4,
			endValue: 39.0,
			institution: "MinHacienda / BanRep",
			seriesName: "Deuda bruta GNC (% del PIB)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "2010-12-31",
			explanation: "La deuda pública se mantuvo estable, pasando de 39,4% a 39,0% del PIB. El gasto anticíclico de 2009–2010 fue compensado por la revaluación del peso.",
			shortReason: "revaluación del peso",
		},
		salario_minimo: {
			status: "verified",
			value: -1.99,
			startValue: 2.42,
			endValue: 0.43,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "2010-12-31",
			explanation: "El mínimo subió a $515.000, con una ganancia real de apenas 0,43 puntos sobre la inflación en 2010. El ajuste de 2010 (3,6%) fue conservador tras la desaceleración de 2009.",
			shortReason: "ajuste conservador",
		},
		tasa_politica: {
			status: "verified",
			value: -3.75,
			startValue: 6.75,
			endValue: 3.0,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria (agosto)",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2010-08-31",
			explanation: "La tasa de referencia cayó de 6,75% en agosto de 2006 a 3,00% en agosto de 2010. El Emisor llevó la tasa a mínimos históricos para estimular la economía tras la crisis global.",
			shortReason: "estímulo poscrisis",
		},
		gasolina: {
			status: "verified",
			value: 15.9,
			startValue: 6188,
			endValue: 7173,
			institution: "MinMinas / CREG",
			seriesName: "Precio promedio de referencia galón gasolina corriente",
			sourceUrl: SRC.cregGasolina,
			cutoffDate: "2010-12-31",
			explanation: "La gasolina subió 15,9%, de $6.188 a $7.173 por galón. La caída del dólar en Colombia amortiguó parcialmente la volatilidad del crudo tras 2008.",
			shortReason: "dólar más bajo",
		},
		pobreza: unavail("DANE", "Pobreza monetaria (MESEP)", SRC.danePobreza, "2010-12-31", "Sin cifra única anual de 2006 homologada con el dato de 2010 (37,2%).", "El empalme ECH–GEIH de 2006 impide calcular una variación neta exacta hasta 2010."),
		ied: {
			status: "verified",
			value: 3.9,
			startValue: 6656,
			endValue: 6915,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "2010-12-31",
			explanation: "La inversión extranjera directa subió 3,9%, de US$6.656 a US$6.915 millones. El flujo se sostuvo en petróleo y minería pese a la crisis financiera global.",
			shortReason: "minería y petróleo",
		},
		educacion: {
			status: "verified",
			value: 17.3,
			startValue: 381.0,
			endValue: 398.3,
			institution: "ICFES / OCDE",
			seriesName: "Pruebas PISA promedio (Lectura, Matemáticas, Ciencias)",
			sourceUrl: SRC.icfesPisa,
			cutoffDate: "2010-12-31",
			methodologyNote: "Compara PISA 2006 (381,0 promedio) frente a PISA 2009 (398,3 promedio).",
			explanation: "El puntaje promedio PISA de Colombia subió 17,3 puntos entre 2006 y 2009 (de 381,0 a 398,3), con mejoras en lectura, matemáticas y ciencias.",
			shortReason: "avance general",
		},
		agro: unavail("DANE", "PIB agropecuario (base 2015)", SRC.danePib, "2010-12-31", "2006 en revisión de empalme; 2010 cerró en ~0,1% afectado por fenómeno de La Niña.", "No hay dato único cerrado de 2006 en la misma base 2015 para comparar con 2010."),
		turismo: unavail("Migración Colombia / MinCIT", "Visitantes no residentes", SRC.minCit, "2010-12-31", "La serie comparable inicia en 2010 (~2,6 millones), sin registro homologado de 2006.", "No existe serie comparable de visitantes no residentes para 2006."),
	},

	"santos-2010": {
		inflacion: {
			status: "verified",
			value: 0.71,
			startValue: 2.31,
			endValue: 3.02,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 2010 vs agosto 2014)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2014-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual subió levemente de 2,31% en agosto de 2010 a 3,02% en agosto de 2014. El Banco de la República mantuvo los precios dentro de su rango meta todo el cuatrienio.",
			shortReason: "dentro de meta",
			earlyWindow: {
				status: "verified",
				value: 0.28,
				startValue: 2.31,
				endValue: 2.59,
				institution: "DANE",
				seriesName: "IPC variación anual (agosto 2010 vs noviembre 2010)",
				sourceUrl: SRC.daneIpc,
				cutoffDate: "2010-11-30",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara IPC anual de agosto 2010 (2,31%) frente a noviembre 2010 (2,59%).",
				explanation: "Entre agosto y noviembre de 2010 la inflación anual subió de 2,31% a 2,59%, manteniéndose debajo del centro de la meta del Banco de la República.",
				shortReason: "baja inflación inicial",
			},
		},
		desempleo: {
			status: "verified",
			value: -2.3,
			startValue: 11.4,
			endValue: 9.1,
			institution: "DANE",
			seriesName: "Tasa de desocupación promedio anual (GEIH)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2014-12-31",
			explanation: "El desempleo bajó 2,3 puntos, de 11,4% en 2010 a 9,1% en 2014. La reforma tributaria de 2012 eliminó parafiscales (CREE) y abarató la contratación formal.",
			shortReason: "empleo formal",
			earlyWindow: {
				status: "verified",
				value: -1.0,
				startValue: 11.2,
				endValue: 10.2,
				institution: "DANE",
				seriesName: "Tasa de desocupación mensual nacional (GEIH, ago–oct 2010)",
				sourceUrl: SRC.daneGeih,
				cutoffDate: "2010-10-31",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara agosto de 2010 (11,2%) frente a octubre de 2010 (10,2%).",
				explanation: "Entre agosto y octubre de 2010 la tasa mensual nacional bajó de 11,2% a 10,2%, impulsada por comercio y recuperación tras la desaceleración de 2009.",
				shortReason: "rebote comercial",
			},
		},
		seguridad: {
			status: "verified",
			value: -11.91,
			startValue: 38.4,
			endValue: 26.49,
			institution: "Medicina Legal",
			seriesName: "Forensis — Tasa de homicidios por 100 mil hab.",
			sourceUrl: SRC.medLegal,
			cutoffDate: "2014-12-31",
			explanation: "La tasa de homicidios bajó 11,9 puntos, de 38,4 en 2010 a 26,49 en 2014. El desescalamiento militar y el inicio de los diálogos de paz con las FARC redujeron las muertes violentas.",
			shortReason: "diálogos de paz",
		},
		pib: {
			status: "verified",
			value: 0.0,
			startValue: 4.5,
			endValue: 4.5,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real (base 2015)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2014-12-31",
			explanation: "La economía cerró al mismo ritmo de 4,5% que recibió en 2010. El auge petrolero y la inversión en construcción e infraestructura sostuvieron una expansión alta.",
			shortReason: "auge petrolero",
		},
		dolar: {
			status: "verified",
			value: 4.0,
			startValue: 1815.46,
			endValue: 1888.51,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2014-08-07",
			explanation: "El dólar apenas subió 4,0%, de $1.815,46 a $1.888,51 entre agosto de 2010 y agosto de 2014. Los altos precios del petróleo mantuvieron abundante entrada de dólares hasta finales de 2014.",
			shortReason: "crudo caro",
			earlyWindow: {
				status: "verified",
				value: 5.9,
				startValue: 1815.46,
				endValue: 1923.13,
				institution: "Banco de la República / Superfinanciera",
				seriesName: "TRM certificada (7 ago 2010 vs 18 dic 2010)",
				sourceUrl: SRC.banrepTrm,
				cutoffDate: "2010-12-18",
				methodologyNote: "Primeros ~130 días: TRM certificada del 7 de agosto ($1.815,46) frente al 18 de diciembre de 2010 ($1.923,13).",
				explanation: "En los primeros 133 días de gobierno el dólar subió 5,9%, de $1.815,46 a $1.923,13, en medio de compras de divisas del Banco de la República.",
				shortReason: "compras BanRep",
			},
		},
		deuda: {
			status: "verified",
			value: -0.2,
			startValue: 39.0,
			endValue: 38.8,
			institution: "MinHacienda / BanRep",
			seriesName: "Deuda bruta GNC (% del PIB)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "2014-12-31",
			explanation: "La deuda pública bajó levemente de 39,0% a 38,8% del PIB. La aprobación de la regla fiscal en 2011 y los ingresos petroleros contuvieron el endeudamiento.",
			shortReason: "regla fiscal",
		},
		salario_minimo: {
			status: "verified",
			value: 0.41,
			startValue: 0.43,
			endValue: 0.84,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "2014-12-31",
			explanation: "El mínimo subió a $616.000 y mantuvo ganancias reales moderadas, pasando de 0,43 a 0,84 puntos sobre la inflación. La estabilidad de precios permitió mejoras sin presiones salariales.",
			shortReason: "precios estables",
		},
		tasa_politica: {
			status: "verified",
			value: 1.5,
			startValue: 3.0,
			endValue: 4.5,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria (agosto)",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2014-08-31",
			explanation: "La tasa de referencia subió de 3,00% en agosto de 2010 a 4,50% en agosto de 2014. El Emisor normalizó gradualmente el costo del crédito ante el buen ritmo de la demanda.",
			shortReason: "normalización monetaria",
			earlyWindow: {
				status: "verified",
				value: 0.0,
				startValue: 3.0,
				endValue: 3.0,
				institution: "Banco de la República",
				seriesName: "Tasa de intervención (agosto 2010 vs diciembre 2010)",
				sourceUrl: SRC.banrepTasa,
				cutoffDate: "2010-12-18",
				methodologyNote: "Primeros ~130 días: tasa de referencia estable en 3,00% entre agosto y diciembre de 2010.",
				explanation: "Entre agosto y diciembre de 2010 el Banco de la República mantuvo la tasa inalterada en 3,00% con la inflación bajo control.",
				shortReason: "tasa estable",
			},
		},
		gasolina: {
			status: "verified",
			value: 18.4,
			startValue: 7173,
			endValue: 8496,
			institution: "MinMinas / CREG",
			seriesName: "Precio promedio de referencia galón gasolina corriente",
			sourceUrl: SRC.cregGasolina,
			cutoffDate: "2014-12-31",
			explanation: "La gasolina subió 18,4%, de $7.173 a $8.496 por galón. Los precios siguieron gradualmente la referencia internacional mientras el crudo estuvo por encima de 90 dólares.",
			shortReason: "crudo alto",
		},
		pobreza: {
			status: "verified",
			value: -8.7,
			startValue: 37.2,
			endValue: 28.5,
			institution: "DANE",
			seriesName: "Pobreza monetaria nacional (GEIH)",
			sourceUrl: SRC.danePobreza,
			cutoffDate: "2014-12-31",
			explanation: "La pobreza monetaria bajó 8,7 puntos, de 37,2% en 2010 a 28,5% en 2014 (y el Gini bajó de 0,560 a 0,538). La creación de empleo formal y los programas sociales redujeron la vulnerabilidad.",
			shortReason: "empleo y subsidios",
		},
		ied: {
			status: "verified",
			value: 133.8,
			startValue: 6915,
			endValue: 16169,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "2014-12-31",
			explanation: "La inversión extranjera se disparó 133,8%, pasando de US$6.915 a US$16.169 millones. El auge petrolero y el grado de inversión atrajeron montos históricos.",
			shortReason: "grado de inversión",
		},
		educacion: {
			status: "verified",
			value: -5.6,
			startValue: 398.3,
			endValue: 392.7,
			institution: "ICFES / OCDE",
			seriesName: "Pruebas PISA promedio (2009 vs 2012)",
			sourceUrl: SRC.icfesPisa,
			cutoffDate: "2014-12-31",
			methodologyNote: "Compara PISA 2009 (398,3 promedio) frente a PISA 2012 (392,7 promedio).",
			explanation: "El promedio PISA bajó 5,6 puntos entre 2009 y 2012 (de 398,3 a 392,7). Los resultados mostraron estancamiento en lectura y matemáticas antes de las mejoras de 2015.",
			shortReason: "rezago en lectura",
		},
		agro: {
			status: "verified",
			value: 2.2,
			startValue: 0.1,
			endValue: 2.3,
			institution: "DANE",
			seriesName: "Crecimiento anual PIB agropecuario",
			sourceUrl: SRC.danePib,
			cutoffDate: "2014-12-31",
			explanation: "El PIB agropecuario aceleró de 0,1% en 2010 a 2,3% en 2014. La renovación de cafetales y la recuperación climática tras La Niña levantaron la producción.",
			shortReason: "café y clima",
		},
		turismo: {
			status: "verified",
			value: 61.2,
			startValue: 2.6,
			endValue: 4.19,
			institution: "Migración Colombia / MinCIT",
			seriesName: "Visitantes no residentes (millones)",
			sourceUrl: SRC.minCit,
			cutoffDate: "2014-12-31",
			explanation: "La llegada de visitantes no residentes creció 61,2%, de 2,60 a 4,19 millones. La mejora de seguridad y la promoción internacional ampliaron las rutas aéreas.",
			shortReason: "más rutas aéreas",
		},
	},

	"santos-2014": {
		inflacion: {
			status: "verified",
			value: 0.08,
			startValue: 3.02,
			endValue: 3.1,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 2014 vs agosto 2018)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2018-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual cerró prácticamente igual, pasando de 3,02% en agosto de 2014 a 3,10% en agosto de 2018. Tras el choque de El Niño en 2016, las tasas altas del BanRep la regresaron a la meta.",
			shortReason: "freno tras El Niño",
			earlyWindow: {
				status: "verified",
				value: 0.63,
				startValue: 3.02,
				endValue: 3.65,
				institution: "DANE",
				seriesName: "IPC variación anual (agosto 2014 vs noviembre 2014)",
				sourceUrl: SRC.daneIpc,
				cutoffDate: "2014-11-30",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara IPC anual de agosto 2014 (3,02%) frente a noviembre 2014 (3,65%).",
				explanation: "Entre agosto y noviembre de 2014 la inflación anual subió de 3,02% a 3,65%, presionada por alimentos y devaluación tras el desplome del petróleo.",
				shortReason: "alza alimentos",
			},
		},
		desempleo: {
			status: "verified",
			value: 0.6,
			startValue: 9.1,
			endValue: 9.7,
			institution: "DANE",
			seriesName: "Tasa de desocupación promedio anual (GEIH)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2018-12-31",
			explanation: "El desempleo subió 0,6 puntos, de 9,1% en 2014 a 9,7% en 2018. El desplome del precio del petróleo frenó la economía y la creación de empleo.",
			shortReason: "choque petrolero",
			earlyWindow: {
				status: "verified",
				value: -1.0,
				startValue: 8.9,
				endValue: 7.9,
				institution: "DANE",
				seriesName: "Tasa de desocupación mensual nacional (GEIH, ago–oct 2014)",
				sourceUrl: SRC.daneGeih,
				cutoffDate: "2014-10-31",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara agosto de 2014 (8,9%) frente a octubre de 2014 (7,9%).",
				explanation: "Entre agosto y octubre de 2014 la tasa mensual bajó de 8,9% a 7,9% por el empuje estacional del comercio antes de sentir el choque petrolero.",
				shortReason: "comercio estacional",
			},
		},
		seguridad: {
			status: "verified",
			value: -2.15,
			startValue: 26.49,
			endValue: 24.34,
			institution: "Medicina Legal",
			seriesName: "Forensis — Tasa de homicidios por 100 mil hab.",
			sourceUrl: SRC.medLegal,
			cutoffDate: "2018-12-31",
			explanation: "La tasa de homicidios bajó de 26,49 en 2014 a 24,34 en 2018, uno de los mínimos recientes. La firma del Acuerdo de Paz con las FARC en 2016 redujo la violencia armada.",
			shortReason: "Acuerdo de Paz",
		},
		pib: {
			status: "verified",
			value: -1.9,
			startValue: 4.5,
			endValue: 2.6,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real (base 2015)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2018-12-31",
			explanation: "El crecimiento se desaceleró de 4,5% en 2014 a 2,6% en 2018. El choque petrolero de 2014–2016 redujo la inversión y el ingreso nacional.",
			shortReason: "caída del crudo",
		},
		dolar: {
			status: "verified",
			value: 53.5,
			startValue: 1888.51,
			endValue: 2898.86,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2018-08-07",
			explanation: "El dólar subió 53,5%, de $1.888,51 en agosto de 2014 a $2.898,86 en agosto de 2018. La caída a la mitad del precio del petróleo redujo los ingresos de divisas al país.",
			shortReason: "desplome del petróleo",
			earlyWindow: {
				status: "verified",
				value: 27.8,
				startValue: 1888.51,
				endValue: 2412.79,
				institution: "Banco de la República / Superfinanciera",
				seriesName: "TRM certificada (7 ago 2014 vs 18 dic 2014)",
				sourceUrl: SRC.banrepTrm,
				cutoffDate: "2014-12-18",
				methodologyNote: "Primeros ~130 días: TRM certificada del 7 de agosto ($1.888,51) frente al 18 de diciembre de 2014 ($2.412,79).",
				explanation: "En los primeros 133 días el dólar saltó 27,8%, de $1.888,51 a $2.412,79, por la abrupta caída de los precios mundiales del petróleo.",
				shortReason: "choque petrolero",
			},
		},
		deuda: {
			status: "verified",
			value: 4.6,
			startValue: 38.8,
			endValue: 43.4,
			institution: "MinHacienda / BanRep",
			seriesName: "Deuda bruta GNC (% del PIB)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "2018-12-31",
			explanation: "La deuda pública subió de 38,8% a 43,4% del PIB. La pérdida de renta petrolera y la devaluación del peso encarecieron el saldo de la deuda externa.",
			shortReason: "menor renta petrolera",
		},
		salario_minimo: {
			status: "verified",
			value: 1.88,
			startValue: 0.84,
			endValue: 2.72,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "2018-12-31",
			explanation: "El mínimo subió a $781.242 y amplió su ganancia real de 0,84 a 2,72 puntos sobre la inflación. En 2018 el ajuste (5,9%) superó ampliamente al IPC (3,18%).",
			shortReason: "ajuste sobre IPC",
		},
		tasa_politica: {
			status: "verified",
			value: -0.25,
			startValue: 4.5,
			endValue: 4.25,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria (agosto)",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2018-08-31",
			explanation: "La tasa de referencia cerró en 4,25% en agosto de 2018, 0,25 puntos por debajo de 2014. Tras subir al 7,75% en 2016 para frenar la inflación, el Emisor la bajó para apoyar la recuperación.",
			shortReason: "recorte tras ajuste",
			earlyWindow: {
				status: "verified",
				value: 0.0,
				startValue: 4.5,
				endValue: 4.5,
				institution: "Banco de la República",
				seriesName: "Tasa de intervención (agosto 2014 vs diciembre 2014)",
				sourceUrl: SRC.banrepTasa,
				cutoffDate: "2014-12-18",
				methodologyNote: "Primeros ~130 días: tasa de referencia en 4,50% desde el cierre de agosto hasta diciembre de 2014.",
				explanation: "Tras el alza del 29 de agosto a 4,50%, el Banco de la República mantuvo la tasa quieta hasta diciembre de 2014.",
				shortReason: "pausa tras alza",
			},
		},
		gasolina: {
			status: "verified",
			value: 12.6,
			startValue: 8496,
			endValue: 9563,
			institution: "MinMinas / CREG",
			seriesName: "Precio promedio de referencia galón gasolina corriente",
			sourceUrl: SRC.cregGasolina,
			cutoffDate: "2018-12-31",
			explanation: "La gasolina subió 12,6%, de $8.496 a $9.563 por galón. Aunque el petróleo internacional cayó, el dólar más caro y los impuestos de la reforma de 2016 mantuvieron alzas moderadas.",
			shortReason: "dólar e impuestos",
		},
		pobreza: {
			status: "verified",
			value: -1.5,
			startValue: 28.5,
			endValue: 27.0,
			institution: "DANE",
			seriesName: "Pobreza monetaria nacional (GEIH)",
			sourceUrl: SRC.danePobreza,
			cutoffDate: "2018-12-31",
			explanation: "La pobreza monetaria bajó 1,5 puntos, de 28,5% en 2014 a 27,0% en 2018 (y el Gini bajó de 0,538 a 0,517). La reducción se frenó frente al cuatrienio previo por el menor crecimiento.",
			shortReason: "menor crecimiento",
		},
		ied: {
			status: "verified",
			value: -46.3,
			startValue: 16169,
			endValue: 8679,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "2018-12-31",
			explanation: "La inversión extranjera cayó 46,3%, de US$16.169 a US$8.679 millones. El fin del auge de precios del petróleo redujo drásticamente la inversión en hidrocarburos.",
			shortReason: "fin auge petrolero",
		},
		educacion: {
			status: "verified",
			value: 17.6,
			startValue: 392.7,
			endValue: 410.3,
			institution: "ICFES / OCDE",
			seriesName: "Pruebas PISA promedio (2012 vs 2015)",
			sourceUrl: SRC.icfesPisa,
			cutoffDate: "2018-12-31",
			methodologyNote: "Compara PISA 2012 (392,7 promedio) frente a PISA 2015 (410,3 promedio).",
			explanation: "El puntaje promedio PISA dio su mayor salto histórico (+17,6 puntos, de 392,7 a 410,3 en 2015), impulsado por mejoras en lectura, ciencias y matemáticas.",
			shortReason: "salto en todas",
		},
		agro: {
			status: "verified",
			value: -0.2,
			startValue: 2.3,
			endValue: 2.1,
			institution: "DANE",
			seriesName: "Crecimiento anual PIB agropecuario",
			sourceUrl: SRC.danePib,
			cutoffDate: "2018-12-31",
			explanation: "El crecimiento agropecuario pasó de 2,3% en 2014 a 2,1% en 2018. El sector mantuvo una expansión estable apoyada en exportaciones agrícolas y acuicultura.",
			shortReason: "ritmo estable",
		},
		turismo: {
			status: "verified",
			value: 2.1,
			startValue: 4.19,
			endValue: 4.28,
			institution: "Migración Colombia / MinCIT",
			seriesName: "Visitantes no residentes (millones)",
			sourceUrl: SRC.minCit,
			cutoffDate: "2018-12-31",
			explanation: "Los visitantes no residentes subieron 2,1%, pasando de 4,19 millones a 4,28 millones en 2018. El Acuerdo de Paz mejoró la percepción del país como destino turístico.",
			shortReason: "mayor confianza",
		},
	},

	"duque-2018": {
		inflacion: {
			status: "verified",
			value: 7.74,
			startValue: 3.1,
			endValue: 10.84,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 2018 vs agosto 2022)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2022-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual pasó de 3,10% en agosto de 2018 a 10,84% en agosto de 2022. Los cuellos de botella tras la pandemia y el alza mundial de alimentos y fertilizantes dispararon los precios.",
			shortReason: "choque pospandemia",
			earlyWindow: {
				status: "verified",
				value: 0.17,
				startValue: 3.1,
				endValue: 3.27,
				institution: "DANE",
				seriesName: "IPC variación anual (agosto 2018 vs noviembre 2018)",
				sourceUrl: SRC.daneIpc,
				cutoffDate: "2018-11-30",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara IPC anual de agosto 2018 (3,10%) frente a noviembre 2018 (3,27%).",
				explanation: "Entre agosto y noviembre de 2018 la inflación anual pasó de 3,10% a 3,27%, manteniéndose estable cerca de la meta del 3%.",
				shortReason: "precios en meta",
			},
		},
		desempleo: {
			status: "verified",
			value: 1.5,
			startValue: 9.7,
			endValue: 11.2,
			institution: "DANE",
			seriesName: "Tasa de desocupación promedio anual (GEIH)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2022-12-31",
			explanation: "El desempleo subió 1,5 puntos, de 9,7% en 2018 a 11,2% en 2022. Tras el golpe de la pandemia en 2020 (15,9%), el mercado laboral no alcanzó a recuperar los niveles previos.",
			shortReason: "secuela pandemia",
			earlyWindow: {
				status: "verified",
				value: -0.1,
				startValue: 9.2,
				endValue: 9.1,
				institution: "DANE",
				seriesName: "Tasa de desocupación mensual nacional (GEIH, ago–oct 2018)",
				sourceUrl: SRC.daneGeih,
				cutoffDate: "2018-10-31",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara agosto de 2018 (9,2%) frente a octubre de 2018 (9,1%).",
				explanation: "Entre agosto y octubre de 2018 la tasa de desempleo bajó levemente de 9,2% a 9,1%, con comportamiento estable del empleo urbano y rural.",
				shortReason: "mercado estable",
			},
		},
		seguridad: {
			status: "verified",
			value: 2.63,
			startValue: 24.34,
			endValue: 26.97,
			institution: "Medicina Legal",
			seriesName: "Forensis — Tasa de homicidios por 100 mil hab.",
			sourceUrl: SRC.medLegal,
			cutoffDate: "2022-12-31",
			explanation: "La tasa de homicidios subió de 24,34 en 2018 a 26,97 en 2022. Disidencias, ELN y bandas criminales disputaron territorios rurales y rutas ilícitas tras la pandemia.",
			shortReason: "disputa territorial",
		},
		pib: {
			status: "verified",
			value: 4.7,
			startValue: 2.6,
			endValue: 7.3,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real (base 2015)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2022-12-31",
			explanation: "El crecimiento pasó de 2,6% en 2018 a 7,3% en 2022. Tras el desplome por la pandemia en 2020 (-7,2%), el consumo de los hogares impulsó un fuerte rebote.",
			shortReason: "rebote pospandemia",
		},
		dolar: {
			status: "verified",
			value: 48.3,
			startValue: 2898.86,
			endValue: 4300.3,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2022-08-07",
			explanation: "El dólar subió 48,3%, de $2.898,86 en agosto de 2018 a $4.300,30 en agosto de 2022. La crisis de la pandemia, la pérdida del grado de inversión en 2021 y la subida de tasas en EE. UU. presionaron el peso.",
			shortReason: "tasas EE. UU.",
			earlyWindow: {
				status: "verified",
				value: 10.0,
				startValue: 2898.86,
				endValue: 3188.66,
				institution: "Banco de la República / Superfinanciera",
				seriesName: "TRM certificada (7 ago 2018 vs 18 dic 2018)",
				sourceUrl: SRC.banrepTrm,
				cutoffDate: "2018-12-18",
				methodologyNote: "Primeros ~130 días: TRM certificada del 7 de agosto ($2.898,86) frente al 18 de diciembre de 2018 ($3.188,66).",
				explanation: "En los primeros 133 días el dólar subió 10,0%, de $2.898,86 a $3.188,66, por el alza de tasas de la Reserva Federal y la volatilidad del crudo.",
				shortReason: "tasas Fed y crudo",
			},
		},
		deuda: {
			status: "verified",
			value: 17.3,
			startValue: 43.4,
			endValue: 60.7,
			institution: "MinHacienda / BanRep",
			seriesName: "Deuda bruta GNC (% del PIB)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "2022-12-31",
			explanation: "La deuda pública saltó de 43,4% a 60,7% del PIB. El gasto de emergencia por el COVID-19 (subsidios, salud y créditos) y la caída de ingresos en 2020 obligaron a endeudarse más.",
			shortReason: "gasto pandemia",
		},
		salario_minimo: {
			status: "verified",
			value: -5.77,
			startValue: 2.72,
			endValue: -3.05,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "2022-12-31",
			explanation: "Aunque el mínimo llegó a $1.000.000 en 2022 (+10,07%), la inflación de 13,12% dejó una pérdida real de 3,05 puntos. El costo de vida superó el ajuste decretado.",
			shortReason: "inflación de 13,1%",
		},
		tasa_politica: {
			status: "verified",
			value: 4.75,
			startValue: 4.25,
			endValue: 9.0,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria (agosto)",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2022-08-31",
			explanation: "La tasa de referencia subió de 4,25% en agosto de 2018 a 9,00% en agosto de 2022. Tras bajarla al 1,75% en pandemia, el Emisor inició alzas rápidas para frenar el choque inflacionario.",
			shortReason: "choque inflacionario",
			earlyWindow: {
				status: "verified",
				value: 0.0,
				startValue: 4.25,
				endValue: 4.25,
				institution: "Banco de la República",
				seriesName: "Tasa de intervención (agosto 2018 vs diciembre 2018)",
				sourceUrl: SRC.banrepTasa,
				cutoffDate: "2018-12-18",
				methodologyNote: "Primeros ~130 días: tasa de referencia estable en 4,25% entre agosto y diciembre de 2018.",
				explanation: "Entre agosto y diciembre de 2018 el Banco de la República dejó estable la tasa en 4,25% ante una inflación controlada.",
				shortReason: "inflación controlada",
			},
		},
		gasolina: {
			status: "verified",
			value: 5.9,
			startValue: 9563,
			endValue: 10123,
			institution: "MinMinas / CREG",
			seriesName: "Precio promedio de referencia galón gasolina corriente",
			sourceUrl: SRC.cregGasolina,
			cutoffDate: "2022-12-31",
			explanation: "La gasolina apenas subió 5,9%, de $9.563 a $10.123 por galón. El gobierno congeló el precio mediante el Fondo de Estabilización (FEPC), acumulando un alto déficit fiscal.",
			shortReason: "subsidio FEPC",
		},
		pobreza: {
			status: "verified",
			value: 9.6,
			startValue: 27.0,
			endValue: 36.6,
			institution: "DANE",
			seriesName: "Pobreza monetaria nacional (GEIH)",
			sourceUrl: SRC.danePobreza,
			cutoffDate: "2022-12-31",
			explanation: "La pobreza monetaria subió 9,6 puntos, de 27,0% en 2018 a 36,6% en 2022 (y el Gini pasó de 0,517 a 0,548). La pérdida de empleos en pandemia y la inflación de alimentos golpearon a los hogares.",
			shortReason: "pandemia y alimentos",
		},
		ied: {
			status: "verified",
			value: 99.7,
			startValue: 8679,
			endValue: 17332,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "2022-12-31",
			explanation: "La inversión extranjera se duplicó (+99,7%), pasando de US$8.679 a US$17.332 millones. La reapertura tras el COVID-19 y la reinversión de utilidades impulsaron el rebote en 2022.",
			shortReason: "reapertura económica",
		},
		educacion: {
			status: "verified",
			value: -5.0,
			startValue: 410.3,
			endValue: 405.3,
			institution: "ICFES / OCDE",
			seriesName: "Pruebas PISA promedio (2015 vs 2018)",
			sourceUrl: SRC.icfesPisa,
			cutoffDate: "2022-12-31",
			methodologyNote: "Compara PISA 2015 (410,3 promedio) frente a PISA 2018 (405,3 promedio).",
			explanation: "El promedio PISA bajó 5,0 puntos entre 2015 y 2018 (de 410,3 a 405,3), principalmente por la caída de 13 puntos en lectura.",
			shortReason: "caída en lectura",
		},
		agro: {
			status: "verified",
			value: 0.0,
			startValue: 2.1,
			endValue: 2.1,
			institution: "DANE",
			seriesName: "Crecimiento anual PIB agropecuario",
			sourceUrl: SRC.danePib,
			cutoffDate: "2022-12-31",
			explanation: "El PIB agropecuario cerró en 2,1%, igual que en 2018. El sector resistió la pandemia, pero enfrentó altos costos de fertilizantes e insumos importados.",
			shortReason: "insumos caros",
		},
		turismo: {
			status: "verified",
			value: 7.7,
			startValue: 4.28,
			endValue: 4.61,
			institution: "Migración Colombia / MinCIT",
			seriesName: "Visitantes no residentes (millones)",
			sourceUrl: SRC.minCit,
			cutoffDate: "2022-12-31",
			explanation: "Los visitantes no residentes subieron 7,7%, pasando de 4,28 a 4,61 millones. Tras el cierre aéreo de 2020, la recuperación de 2022 superó los niveles prepandemia.",
			shortReason: "rebote poscierre",
		},
	},

	"petro-2022": {
		inflacion: {
			status: "verified",
			value: -4.6,
			startValue: 10.84,
			endValue: 6.24,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 2022 vs agosto 2026)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2026-08-31",
			cutoffBasis: "aug-to-aug",
			explanation: "La inflación anual bajó de 10,84% en agosto de 2022 a 6,24% en agosto de 2026. Las altas tasas del Banco de la República y el alivio en precios de alimentos frenaron la escalada.",
			shortReason: "tasas y alimentos",
			earlyWindow: {
				status: "verified",
				value: 1.69,
				startValue: 10.84,
				endValue: 12.53,
				institution: "DANE",
				seriesName: "IPC variación anual (agosto 2022 vs noviembre 2022)",
				sourceUrl: SRC.daneIpc,
				cutoffDate: "2022-11-30",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara IPC anual de agosto 2022 (10,84%) frente a noviembre 2022 (12,53%).",
				explanation: "Entre agosto y noviembre de 2022 la inflación anual subió de 10,84% a 12,53%, presionada por el alza de alimentos y transporte.",
				shortReason: "alimentos y transporte",
			},
		},
		desempleo: {
			status: "verified",
			value: -2.3,
			startValue: 11.2,
			endValue: 8.9,
			institution: "DANE",
			seriesName: "Tasa de desocupación promedio anual (GEIH)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2025-12-31",
			methodologyNote: "Compara promedio anual de 2022 (11,2%) frente al último cierre anual completo de 2025 (8,9%).",
			explanation: "El desempleo promedio cayó 2,3 puntos, de 11,2% en 2022 a 8,9% en 2025, el mínimo de la serie comparable GEIH. El crecimiento del empleo público, agro y servicios sostuvo la ocupación.",
			shortReason: "servicios y agro",
			earlyWindow: {
				status: "verified",
				value: -0.9,
				startValue: 10.6,
				endValue: 9.7,
				institution: "DANE",
				seriesName: "Tasa de desocupación mensual nacional (GEIH, ago–oct 2022)",
				sourceUrl: SRC.daneGeih,
				cutoffDate: "2022-10-31",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días: compara agosto de 2022 (10,6%) frente a octubre de 2022 (9,7%).",
				explanation: "Entre agosto y octubre de 2022 la tasa mensual bajó de 10,6% a 9,7%, regresando a un dígito por el empuje del empleo en comercio y servicios.",
				shortReason: "comercio y servicios",
			},
		},
		seguridad: {
			status: "verified",
			value: -1.17,
			startValue: 26.97,
			endValue: 25.8,
			institution: "Medicina Legal",
			seriesName: "Forensis — Tasa de homicidios por 100 mil hab.",
			sourceUrl: SRC.medLegal,
			cutoffDate: "2025-12-31",
			methodologyNote: "Último cierre anual consolidado de 2025 (25,8) frente a 2022 (26,97).",
			explanation: "La tasa de homicidios bajó 1,2 puntos, de 26,97 en 2022 a 25,80 en 2025. Las treguas parciales redujeron choques en algunas zonas, aunque persistió la violencia en regiones disputadas.",
			shortReason: "treguas parciales",
		},
		pib: {
			status: "verified",
			value: -4.7,
			startValue: 7.3,
			endValue: 2.6,
			institution: "DANE",
			seriesName: "Crecimiento anual del PIB real (base 2015)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2025-12-31",
			methodologyNote: "Compara cierre anual 2022 (7,3%) frente al último cierre anual completo de 2025 (2,6%).",
			explanation: "El crecimiento pasó del rebote de 7,3% en 2022 a 2,6% en 2025. Las tasas de interés altas para contener la inflación y la menor inversión frenaron el ritmo económico.",
			shortReason: "tasas e inversión",
		},
		dolar: {
			status: "verified",
			value: -26.6,
			startValue: 4300.3,
			endValue: 3157.43,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 de agosto)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2026-08-07",
			explanation: "El dólar bajó 26,6%, de $4.300,30 el 7 de agosto de 2022 a $3.157,43 el 7 de agosto de 2026. Las altas tasas de interés locales, remesas y menor déficit externo fortalecieron el peso.",
			shortReason: "tasas y remesas",
			earlyWindow: {
				status: "verified",
				value: 11.7,
				startValue: 4300.3,
				endValue: 4802.48,
				institution: "Banco de la República / Superfinanciera",
				seriesName: "TRM certificada (7 ago 2022 vs 18 dic 2022)",
				sourceUrl: SRC.banrepTrm,
				cutoffDate: "2022-12-18",
				methodologyNote: "Primeros ~130 días: TRM certificada del 7 de agosto ($4.300,30) frente al 18 de diciembre de 2022 ($4.802,48).",
				explanation: "En los primeros 133 días el dólar subió 11,7%, de $4.300,30 a $4.802,48, por alzas de tasas globales e incertidumbre fiscal y tributaria.",
				shortReason: "incertidumbre y Fed",
			},
		},
		deuda: {
			status: "verified",
			value: 4.0,
			startValue: 60.7,
			endValue: 64.7,
			institution: "MinHacienda",
			seriesName: "Deuda bruta GNC (% del PIB - MFMP)",
			sourceUrl: SRC.minHacienda,
			cutoffDate: "2025-12-31",
			methodologyNote: "Último cierre anual consolidado de 2025 (64,7% del PIB) frente a 2022 (60,7%).",
			explanation: "La deuda pública subió de 60,7% en 2022 a 64,7% del PIB en 2025. El menor recaudo tributario, los altos intereses de la deuda y el hundimiento de leyes de financiamiento en el Congreso ampliaron el déficit.",
			shortReason: "menor recaudo",
		},
		salario_minimo: {
			status: "verified",
			value: 7.45,
			startValue: -3.05,
			endValue: 4.4,
			institution: "MinTrabajo / DANE",
			seriesName: "SMMLV aumento nominal vs IPC anual (2022 vs 2025)",
			sourceUrl: SRC.minTrabajo,
			cutoffDate: "2025-12-31",
			methodologyNote: "Compara margen real de 2022 (-3,05 pts) frente a 2025 (+4,40 pts: aumento 9,5% vs IPC 5,1%). Para 2026 se decretó un alza nominal de 23% ($1.750.905).",
			explanation: "El salario mínimo pasó a ganar 4,40 puntos sobre la inflación en 2025, revirtiendo la pérdida de 2022. El gobierno decretó alzas por encima del IPC para recuperar poder adquisitivo.",
			shortReason: "alzas sobre IPC",
		},
		tasa_politica: {
			status: "verified",
			value: 2.25,
			startValue: 9.0,
			endValue: 11.25,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria (agosto)",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2026-08-31",
			explanation: "La tasa de referencia subió de 9,00% en agosto de 2022 a 11,25% en agosto de 2026. El Emisor mantuvo el crédito costoso por las presiones de inflación y el déficit fiscal.",
			shortReason: "inflación y déficit",
			earlyWindow: {
				status: "verified",
				value: 3.0,
				startValue: 9.0,
				endValue: 12.0,
				institution: "Banco de la República",
				seriesName: "Tasa de intervención (agosto 2022 vs diciembre 2022)",
				sourceUrl: SRC.banrepTasa,
				cutoffDate: "2022-12-18",
				methodologyNote: "Primeros ~130 días: el Emisor subió la tasa de 9,00% en agosto a 12,00% en diciembre de 2022.",
				explanation: "En los primeros cuatro meses el Banco de la República subió la tasa 3,00 puntos (de 9% a 12%) para frenar la inflación de 2022.",
				shortReason: "alza antiinflación",
			},
		},
		gasolina: {
			status: "verified",
			value: 56.9,
			startValue: 10123,
			endValue: 15886,
			institution: "MinMinas / CREG",
			seriesName: "Precio promedio de referencia galón gasolina corriente",
			sourceUrl: SRC.cregGasolina,
			cutoffDate: "2026-08-07",
			explanation: "El galón de gasolina subió 56,9%, de $10.123 a $15.886. El gobierno desmontó el subsidio del Fondo de Estabilización (FEPC) para cerrar el hueco fiscal heredado.",
			shortReason: "desmonte subsidio",
		},
		pobreza: {
			status: "verified",
			value: -8.6,
			startValue: 36.6,
			endValue: 28.0,
			institution: "DANE",
			seriesName: "Pobreza monetaria nacional (GEIH)",
			sourceUrl: SRC.danePobreza,
			cutoffDate: "2025-12-31",
			explanation: "La pobreza monetaria bajó 8,6 puntos, de 36,6% en 2022 a 28,0% en 2025 (y el Gini bajó de 0,548 a 0,531). La caída de la inflación, el empleo y las transferencias aliviaron los ingresos bajos.",
			shortReason: "empleo e inflación",
		},
		ied: {
			status: "verified",
			value: -33.8,
			startValue: 17332,
			endValue: 11469,
			institution: "Banco de la República",
			seriesName: "Balanza de Pagos — IED neta (USD millones)",
			sourceUrl: SRC.banrepIed,
			cutoffDate: "2025-12-31",
			explanation: "La inversión extranjera bajó 33,8%, de US$17.332 millones en 2022 a US$11.469 millones en 2025. La menor inversión en nuevos contratos de petróleo y carbón y la cautela ante reformas redujeron los flujos.",
			shortReason: "menos crudo y carbón",
		},
		educacion: {
			status: "verified",
			value: -4.3,
			startValue: 405.3,
			endValue: 401.0,
			institution: "ICFES / OCDE",
			seriesName: "Pruebas PISA promedio (2018 vs 2022)",
			sourceUrl: SRC.icfesPisa,
			cutoffDate: "2025-12-31",
			methodologyNote: "Compara PISA 2018 (405,3 promedio) frente a PISA 2022 (401,0 promedio). En PISA 2025 (publicada en 2026) el promedio fue 398,0.",
			explanation: "El promedio PISA bajó 4,3 puntos entre 2018 y 2022 (de 405,3 a 401,0) por los cierres escolares de pandemia, aunque Colombia cayó menos que el promedio de la OCDE.",
			shortReason: "cierres escolares",
		},
		agro: {
			status: "verified",
			value: 1.0,
			startValue: 2.1,
			endValue: 3.1,
			institution: "DANE",
			seriesName: "Crecimiento anual PIB agropecuario",
			sourceUrl: SRC.danePib,
			cutoffDate: "2025-12-31",
			explanation: "El PIB agropecuario aceleró de 2,1% en 2022 a 3,1% en 2025. El sector pecuario, la palma y el banano convirtieron al campo en uno de los motores del crecimiento.",
			shortReason: "pecuario y palma",
		},
		turismo: {
			status: "verified",
			value: 41.0,
			startValue: 4.61,
			endValue: 6.5,
			institution: "Migración Colombia / MinCIT",
			seriesName: "Visitantes no residentes (millones anuales)",
			sourceUrl: SRC.minCit,
			cutoffDate: "2025-12-31",
			explanation: "Los visitantes no residentes crecieron cerca de 41%, pasando de 4,61 millones en 2022 a más de 6,5 millones anuales hacia 2025. La promoción internacional y el dólar atractivo impulsaron el sector.",
			shortReason: "promoción turística",
		},
	},

	"espriella-2026": {
		inflacion: {
			status: "provisional",
			value: 0.38,
			startValue: 6.24,
			endValue: 6.62,
			institution: "DANE",
			seriesName: "IPC variación anual (agosto 2026 vs noviembre 2026)",
			sourceUrl: SRC.daneIpc,
			cutoffDate: "2026-11-30",
			cutoffBasis: "aug-to-latest",
			methodologyNote: "Gobierno en curso (posesión 7 ago 2026): compara IPC anual de agosto 2026 (6,24%) contra último corte oficial de noviembre 2026 (6,62%).",
			explanation: "En los primeros cuatro meses de gobierno, la inflación anual subió de 6,24% en agosto a 6,62% en noviembre de 2026. Presiones en vivienda, servicios públicos y alimentos impulsaron el repunte.",
			shortReason: "servicios y alimentos",
			earlyWindow: {
				status: "provisional",
				value: 0.38,
				startValue: 6.24,
				endValue: 6.62,
				institution: "DANE",
				seriesName: "IPC variación anual (agosto 2026 vs noviembre 2026)",
				sourceUrl: SRC.daneIpc,
				cutoffDate: "2026-11-30",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días (gobierno en curso): compara agosto 2026 (6,24%) contra noviembre 2026 (6,62%).",
				explanation: "En los primeros cuatro meses de gobierno, la inflación anual subió de 6,24% en agosto a 6,62% en noviembre de 2026.",
				shortReason: "servicios y alimentos",
			},
		},
		desempleo: {
			status: "unavailable",
			value: null,
			startValue: null,
			endValue: null,
			institution: "DANE",
			seriesName: "Tasa de desocupación promedio anual (GEIH)",
			sourceUrl: SRC.daneGeih,
			cutoffDate: "2026-10-31",
			methodologyNote: "Gobierno en curso: aún no cierra el promedio anual de 2026 comparable con cuatrienios completos.",
			explanation: "Gobierno en curso: aún no cierra el promedio anual de 2026 comparable con cuatrienios completos. El corte mensual agosto–octubre se evalúa en Mismo tiempo de gobierno.",
			shortReason: "año sin cerrar",
			earlyWindow: {
				status: "provisional",
				value: -1.0,
				startValue: 9.4,
				endValue: 8.4,
				institution: "DANE",
				seriesName: "Tasa de desocupación mensual nacional (GEIH, ago–oct 2026)",
				sourceUrl: SRC.daneGeih,
				cutoffDate: "2026-10-31",
				cutoffBasis: "aug-to-latest",
				methodologyNote: "Primeros ~130 días (gobierno en curso): compara agosto de 2026 (9,4%) frente al último corte publicado de octubre de 2026 (8,4%).",
				explanation: "Entre agosto y octubre de 2026 la tasa de desempleo bajó de 9,4% a 8,4%. La recuperación estacional de comercio y servicios al cierre del año sostuvo la ocupación.",
				shortReason: "estacional fin año",
			},
		},
		seguridad: unavail("Medicina Legal", "Forensis — Tasa anual de homicidios", SRC.medLegal, "2026-12-18", "Gobierno en curso (posesión 7 ago 2026): el consolidado anual oficial de 2026 se publica en 2027.", "Gobierno en curso: aún no existe cierre anual oficial de homicidios para evaluar este mandato.", "sin cierre anual"),
		pib: {
			status: "methodology-break",
			value: -2.1,
			startValue: 2.6,
			endValue: 0.5,
			institution: "DANE",
			seriesName: "Crecimiento anual PIB real (2025 vs T3 2026)",
			sourceUrl: SRC.danePib,
			cutoffDate: "2026-11-17",
			methodologyNote: "Gobierno en curso: compara cierre anual 2025 (2,6%) con variación anual del tercer trimestre de 2026 (0,5%).",
			explanation: "El ritmo de crecimiento se desaceleró a 0,5% anual en el tercer trimestre de 2026 frente al 2,6% de 2025. Las altas tasas de interés y el freno en agro e industria moderaron la economía.",
			shortReason: "freno T3 2026",
		},
		dolar: {
			status: "provisional",
			value: 9.6,
			startValue: 3157.43,
			endValue: 3459.43,
			institution: "Banco de la República / Superfinanciera",
			seriesName: "TRM certificada (7 ago 2026 vs 18 dic 2026)",
			sourceUrl: SRC.banrepTrm,
			cutoffDate: "2026-12-18",
			methodologyNote: "Gobierno en curso: corte parcial desde la posesión (7 ago 2026) hasta el 18 de diciembre de 2026.",
			explanation: "El dólar subió 9,6%, pasando de $3.157,43 el 7 de agosto a $3.459,43 el 18 de diciembre de 2026. La cautela de los mercados ante la desaceleración y el déficit fiscal presionó la tasa.",
			shortReason: "cautela fiscal",
			earlyWindow: {
				status: "provisional",
				value: 9.6,
				startValue: 3157.43,
				endValue: 3459.43,
				institution: "Banco de la República / Superfinanciera",
				seriesName: "TRM certificada (7 ago 2026 vs 18 dic 2026)",
				sourceUrl: SRC.banrepTrm,
				cutoffDate: "2026-12-18",
				methodologyNote: "Primeros ~130 días (gobierno en curso): TRM certificada del 7 de agosto ($3.157,43) frente al 18 de diciembre de 2026 ($3.459,43).",
				explanation: "En los primeros 133 días de gobierno el dólar subió 9,6%, de $3.157,43 a $3.459,43.",
				shortReason: "cautela fiscal",
			},
		},
		deuda: unavail("MinHacienda", "Deuda bruta GNC (% del PIB)", SRC.minHacienda, "2026-12-18", "Gobierno en curso: el balance oficial de deuda anual de 2026 se consolida al cierre fiscal.", "Gobierno en curso: sin cierre fiscal anual oficial de deuda pública todavía.", "sin cierre fiscal"),
		salario_minimo: unavail("MinTrabajo / DANE", "SMMLV aumento nominal vs IPC anual", SRC.minTrabajo, "2026-12-18", "Gobierno en curso: el salario de 2026 fue decretado antes de agosto y el IPC anual 2026 cierra en enero de 2027.", "Gobierno en curso: aún no se decreta un salario mínimo bajo esta administración ni cierra el IPC anual de 2026.", "sin decreto propio"),
		tasa_politica: {
			status: "provisional",
			value: 1.25,
			startValue: 11.25,
			endValue: 12.5,
			institution: "Banco de la República",
			seriesName: "Tasa de intervención de política monetaria",
			sourceUrl: SRC.banrepTasa,
			cutoffDate: "2026-12-18",
			methodologyNote: "Gobierno en curso: compara agosto de 2026 (11,25%) frente a la decisión de diciembre de 2026 (12,50%).",
			explanation: "La tasa de referencia subió de 11,25% en agosto a 12,50% en diciembre de 2026. El Banco de la República endureció su postura ante el repunte de la inflación a fin de año.",
			shortReason: "repunte inflación",
			earlyWindow: {
				status: "provisional",
				value: 1.25,
				startValue: 11.25,
				endValue: 12.5,
				institution: "Banco de la República",
				seriesName: "Tasa de intervención (agosto 2026 vs diciembre 2026)",
				sourceUrl: SRC.banrepTasa,
				cutoffDate: "2026-12-18",
				methodologyNote: "Primeros ~130 días (gobierno en curso): el Emisor subió la tasa de 11,25% en agosto a 12,50% en diciembre de 2026.",
				explanation: "En los primeros 133 días el Banco de la República subió la tasa 1,25 puntos, de 11,25% a 12,50%.",
				shortReason: "repunte inflación",
			},
		},
		gasolina: unavail("MinMinas / CREG", "Precio promedio de referencia galón gasolina corriente", SRC.cregGasolina, "2026-12-18", "Sin corte oficial comparable entre el 7 de agosto de 2026 y diciembre de 2026 ($15.886).", "Gobierno en curso: el precio promedio se mantuvo cerca de $15.886 sin serie de corte de agosto publicada para variación exacta.", "sin serie comparable"),
		pobreza: unavail("DANE", "Pobreza monetaria nacional (GEIH)", SRC.danePobreza, "2026-12-18", "Gobierno en curso: la medición de pobreza monetaria de 2026 se publica en 2027.", "Gobierno en curso: aún no existe publicación oficial de pobreza monetaria para 2026.", "sin cierre anual"),
		ied: unavail("Banco de la República", "Balanza de Pagos — IED neta", SRC.banrepIed, "2026-12-18", "Gobierno en curso: la Balanza de Pagos anual de 2026 se consolida en 2027.", "Gobierno en curso: sin cierre anual oficial de inversión extranjera directa para 2026.", "sin cierre anual"),
		educacion: unavail("ICFES / MEN", "Pruebas PISA", SRC.icfesPisa, "2026-12-18", "Los resultados PISA 2025 (publicados en 2026) corresponden al ciclo previo.", "Gobierno en curso: no hay ciclo PISA aplicado durante este mandato todavía.", "sin ciclo aplicado"),
		agro: unavail("DANE", "PIB agropecuario anual", SRC.danePib, "2026-12-18", "Gobierno en curso: el cierre anual sectorial de 2026 se publica en 2027.", "Gobierno en curso: sin cierre anual oficial del PIB agropecuario para 2026.", "sin cierre anual"),
		turismo: unavail("Migración Colombia / MinCIT", "Visitantes no residentes", SRC.minCit, "2026-12-18", "Gobierno en curso: el consolidado anual de visitantes de 2026 cierra en 2027.", "Gobierno en curso: aún no hay cierre anual oficial de visitantes no residentes para 2026.", "sin cierre anual"),
	},
};

export interface RoundOutcome {
	indicator: IndicatorDef;
	blueRecord: MandateIndicatorRecord;
	redRecord: MandateIndicatorRecord;
	blueValue: number | null;
	redValue: number | null;
	blueScoreValue?: number | null;
	redScoreValue?: number | null;
	winner: "blue" | "red" | "tie";
	comparable: boolean;
}

export interface DuelTally {
	blue: number;
	red: number;
	winner: "blue" | "red" | "tie";
	comparableRounds: number;
}

export interface DuelEvaluationOptions {
	autoFillComparable?: boolean;
	comparisonMode?: ComparisonMode;
}

export interface DuelEvaluationResult {
	rounds: RoundOutcome[];
	tally: DuelTally;
	windowMode: WindowMode;
	comparisonMode: ComparisonMode;
	autoFilledCount: number;
	isProvisional: boolean;
}

export function getIndicatorById(id: IndicatorId): IndicatorDef {
	return INDICATORS.find((ind) => ind.id === id) ?? INDICATORS[0];
}

export function getDefaultIndicators(): IndicatorDef[] {
	return DEFAULT_INDICATOR_IDS.map((id) => getIndicatorById(id));
}

export function resolveIndicators(ids?: IndicatorId[]): IndicatorDef[] {
	if (!ids || ids.length === 0) return getDefaultIndicators();
	const validIds = new Set(INDICATORS.map((i) => i.id));
	const unique: IndicatorId[] = [];
	for (const id of ids) {
		if (validIds.has(id) && !unique.includes(id)) {
			unique.push(id);
		}
	}
	if (unique.length !== 6) return getDefaultIndicators();
	return unique.map((id) => getIndicatorById(id));
}

export function getMandateRecord(
	slug: MandateSlug,
	indicatorId: IndicatorId,
	windowMode: WindowMode = "full",
): MandateIndicatorRecord {
	const base = OFFICIAL_RESULTS[slug][indicatorId];
	if (windowMode === "full") return base;
	if (base.earlyWindow) return { ...base.earlyWindow };
	return unavail(
		base.institution,
		base.seriesName,
		base.sourceUrl,
		base.cutoffDate,
		`Sin corte oficial comparable para los primeros ~${ONGOING_WINDOW_DAYS} días de gobierno.`,
		`No existe corte oficial comparable de los primeros ~${ONGOING_WINDOW_DAYS} días para este indicador en este gobierno.`,
		"sin corte parcial",
	);
}

const SPANISH_MONTHS_SHORT = [
	"ene",
	"feb",
	"mar",
	"abr",
	"may",
	"jun",
	"jul",
	"ago",
	"sep",
	"oct",
	"nov",
	"dic",
] as const;

export function formatCutoffDate(isoDate: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return isoDate;
	const year = match[1];
	const monthIdx = Number(match[2]) - 1;
	const day = Number(match[3]);
	const month = SPANISH_MONTHS_SHORT[monthIdx];
	if (!month || !Number.isInteger(day) || day < 1 || day > 31) return isoDate;
	return `${day} ${month} ${year}`;
}

export function formatPointsLabel(points: number): string {
	return points === 1 ? "1 PT" : `${points} PTS`;
}

export function formatPlainDelta(
	value: number | null,
	indicator: IndicatorDef,
	status?: DataStatus,
): string {
	if (value === null || status === "unavailable") return "Sin dato oficial";
	if (value === 0) return "Sin cambio";
	const absVal = Math.abs(value);
	const abs = absVal.toLocaleString("es-CO", { maximumFractionDigits: 1 });
	const isSingularPt = indicator.shortUnit === "pts" && (absVal === 1 || abs === "1");
	const unit = indicator.shortUnit === "%" ? "%" : isSingularPt ? " pt" : ` ${indicator.shortUnit}`;
	return value < 0 ? `Bajó ${abs}${unit}` : `Subió ${abs}${unit}`;
}

function countWords(text: string): number {
	return text.trim().split(/\s+/).filter(Boolean).length;
}

function formatVerbalCompactDelta(
	value: number | null,
	indicator: IndicatorDef,
	status: DataStatus,
): string {
	if (value === null || status === "unavailable") return "sin dato";
	if (value === 0) return "sin cambio";
	const absVal = Math.abs(value);
	const abs = absVal.toLocaleString("es-CO", { maximumFractionDigits: 1 });
	const isSingularPt = indicator.shortUnit === "pts" && (absVal === 1 || abs === "1");
	const unit = indicator.shortUnit === "%" ? "%" : isSingularPt ? " pt" : ` ${indicator.shortUnit}`;
	return value < 0 ? `bajó ${abs}${unit}` : `subió ${abs}${unit}`;
}

function formatSignedCompactDelta(
	value: number | null,
	indicator: IndicatorDef,
	status: DataStatus,
): string {
	if (value === null || status === "unavailable") return "sin dato";
	if (value === 0) return "0";
	const absVal = Math.abs(value);
	const abs = absVal.toLocaleString("es-CO", { maximumFractionDigits: 1 });
	const isSingularPt = indicator.shortUnit === "pts" && (absVal === 1 || abs === "1");
	const unit = indicator.shortUnit === "%" ? "%" : isSingularPt ? " pt" : ` ${indicator.shortUnit}`;
	return `${value < 0 ? "−" : "+"}${abs}${unit}`;
}

export function buildRoundComparisonLine(
	round: RoundOutcome,
	blue: MandateSummary,
	red: MandateSummary,
): string {
	const blueAvail = round.blueValue !== null && round.blueRecord.status !== "unavailable";
	const redAvail = round.redValue !== null && round.redRecord.status !== "unavailable";

	if (!blueAvail && !redAvail) {
		const line = `Sin dato comparable oficial para ${blue.shortName} ni ${red.shortName}.`;
		return countWords(line) <= 12
			? line
			: `Sin dato comparable para ${blue.shortName} ni ${red.shortName}.`;
	}

	if (!blueAvail || !redAvail) {
		const availName = blueAvail ? blue.shortName : red.shortName;
		const availVal = blueAvail ? round.blueValue : round.redValue;
		const availStatus = blueAvail ? round.blueRecord.status : round.redRecord.status;
		const missingName = blueAvail ? red.shortName : blue.shortName;
		const verbal = `${availName} ${formatVerbalCompactDelta(availVal, round.indicator, availStatus)}; ${missingName} sin dato comparable.`;
		if (countWords(verbal) <= 12) return verbal;
		return `${availName} ${formatSignedCompactDelta(availVal, round.indicator, availStatus)}; ${missingName} sin dato.`;
	}

	const bVerbal = formatVerbalCompactDelta(round.blueValue, round.indicator, round.blueRecord.status);
	const rVerbal = formatVerbalCompactDelta(round.redValue, round.indicator, round.redRecord.status);
	const withReasons = `${blue.shortName} ${bVerbal} (${round.blueRecord.shortReason}); ${red.shortName} ${rVerbal} (${round.redRecord.shortReason}).`;
	if (countWords(withReasons) <= 12) return withReasons;

	const bSigned = formatSignedCompactDelta(round.blueValue, round.indicator, round.blueRecord.status);
	const rSigned = formatSignedCompactDelta(round.redValue, round.indicator, round.redRecord.status);
	const signedWithReasons = `${blue.shortName} ${bSigned} (${round.blueRecord.shortReason}); ${red.shortName} ${rSigned} (${round.redRecord.shortReason}).`;
	if (countWords(signedWithReasons) <= 12) return signedWithReasons;

	const verbalPlain = `${blue.shortName} ${bVerbal}; ${red.shortName} ${rVerbal}.`;
	if (countWords(verbalPlain) <= 12) return verbalPlain;

	return `${blue.shortName} ${bSigned}; ${red.shortName} ${rSigned}.`;
}

export function resolveComparableIndicators(
	blue: MandateSlug,
	red: MandateSlug,
	selectedIds?: IndicatorId[],
	windowMode: WindowMode = "full",
): { indicators: IndicatorDef[]; autoFilledCount: number } {
	const base = resolveIndicators(selectedIds);
	const isComparablePair = (indId: IndicatorId) => {
		const b = getMandateRecord(blue, indId, windowMode);
		const r = getMandateRecord(red, indId, windowMode);
		return b.value !== null && r.value !== null && b.status !== "unavailable" && r.status !== "unavailable";
	};

	const usedIds = new Set<IndicatorId>(base.map((i) => i.id));
	let autoFilledCount = 0;
	const resolved = base.map((ind) => {
		if (isComparablePair(ind.id)) return ind;
		const replacement = INDICATORS.find(
			(candidate) => !usedIds.has(candidate.id) && isComparablePair(candidate.id),
		);
		if (!replacement) return ind;
		usedIds.add(replacement.id);
		autoFilledCount += 1;
		return replacement;
	});

	return { indicators: resolved, autoFilledCount };
}

const POSITIVE_BASELINE_RATE_IDS = new Set<IndicatorId>([
	"inflacion",
	"desempleo",
	"seguridad",
	"deuda",
	"tasa_politica",
	"pobreza",
	"educacion",
]);

export function getEraNormalizedScore(
	indicator: IndicatorDef,
	record: MandateIndicatorRecord,
): number | null {
	if (record.value === null || record.status === "unavailable") return null;
	if (
		indicator.shortUnit !== "%" &&
		POSITIVE_BASELINE_RATE_IDS.has(indicator.id) &&
		typeof record.startValue === "number" &&
		record.startValue > 0 &&
		typeof record.endValue === "number"
	) {
		return Number((((record.endValue - record.startValue) / record.startValue) * 100).toFixed(2));
	}
	return record.value;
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

export function getRoundContext(
	slug: MandateSlug,
	indicatorId: IndicatorId,
	_outcome?: RoundOutcome,
	windowMode: WindowMode = "full",
): string {
	return getMandateRecord(slug, indicatorId, windowMode).explanation;
}

export function evaluateRound(
	indicator: IndicatorDef,
	blueRecord: MandateIndicatorRecord,
	redRecord: MandateIndicatorRecord,
	comparisonMode: ComparisonMode = "raw",
): RoundOutcome {
	const blueValue = blueRecord.value;
	const redValue = redRecord.value;
	const comparable =
		blueValue !== null &&
		redValue !== null &&
		blueRecord.status !== "unavailable" &&
		redRecord.status !== "unavailable";

	const blueScoreValue =
		comparisonMode === "era-normalized" ? getEraNormalizedScore(indicator, blueRecord) : blueValue;
	const redScoreValue =
		comparisonMode === "era-normalized" ? getEraNormalizedScore(indicator, redRecord) : redValue;

	let winner: RoundOutcome["winner"] = "tie";
	if (
		comparable &&
		blueScoreValue !== null &&
		redScoreValue !== null &&
		blueScoreValue !== redScoreValue
	) {
		const blueBetter =
			indicator.direction === "lower-is-better"
				? blueScoreValue < redScoreValue
				: blueScoreValue > redScoreValue;
		winner = blueBetter ? "blue" : "red";
	}

	return {
		indicator,
		blueRecord,
		redRecord,
		blueValue,
		redValue,
		blueScoreValue,
		redScoreValue,
		winner,
		comparable,
	};
}

export function evaluateDuel(
	blue: MandateSlug,
	red: MandateSlug,
	selectedIds?: IndicatorId[],
	windowMode: WindowMode = "full",
	options?: DuelEvaluationOptions,
): RoundOutcome[] {
	const comparisonMode = options?.comparisonMode ?? "raw";
	const activeIndicators = options?.autoFillComparable
		? resolveComparableIndicators(blue, red, selectedIds, windowMode).indicators
		: resolveIndicators(selectedIds);
	return activeIndicators.map((ind) =>
		evaluateRound(
			ind,
			getMandateRecord(blue, ind.id, windowMode),
			getMandateRecord(red, ind.id, windowMode),
			comparisonMode,
		),
	);
}

export function tallyDuel(rounds: RoundOutcome[]): DuelTally {
	const blue = rounds.filter((r) => r.winner === "blue").length;
	const red = rounds.filter((r) => r.winner === "red").length;
	const comparableRounds = rounds.filter((r) => r.comparable).length;
	return {
		blue,
		red,
		winner: blue === red ? "tie" : blue > red ? "blue" : "red",
		comparableRounds,
	};
}

export const CANONICAL_DUEL_OPTIONS: DuelEvaluationOptions = {
	autoFillComparable: true,
	comparisonMode: "raw",
};

export function evaluateDuelWithMeta(
	blue: MandateSlug,
	red: MandateSlug,
	selectedIds?: IndicatorId[],
	windowMode: WindowMode = "full",
	options?: DuelEvaluationOptions,
): DuelEvaluationResult {
	const comparisonMode = options?.comparisonMode ?? "raw";
	const autoFilledCount = options?.autoFillComparable
		? resolveComparableIndicators(blue, red, selectedIds, windowMode).autoFilledCount
		: 0;
	const rounds = evaluateDuel(blue, red, selectedIds, windowMode, options);
	const tally = tallyDuel(rounds);
	const blueMandate = MANDATES.find((m) => m.slug === blue);
	const redMandate = MANDATES.find((m) => m.slug === red);
	const isProvisional = Boolean(
		blueMandate?.isIncumbent ||
			redMandate?.isIncumbent ||
			rounds.some(
				(r) =>
					r.blueRecord.status === "provisional" || r.redRecord.status === "provisional",
			),
	);
	return {
		rounds,
		tally,
		windowMode,
		comparisonMode,
		autoFilledCount,
		isProvisional,
	};
}

export function evaluateCanonicalDuel(
	blue: MandateSlug,
	red: MandateSlug,
): DuelEvaluationResult {
	return evaluateDuelWithMeta(blue, red, undefined, "full", CANONICAL_DUEL_OPTIONS);
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function getDatasetLatestCutoffIso(): string {
	let latest = "";
	for (const table of Object.values(OFFICIAL_RESULTS)) {
		for (const rec of Object.values(table)) {
			if (rec.status !== "unavailable" && ISO_DATE_RE.test(rec.cutoffDate) && rec.cutoffDate > latest) {
				latest = rec.cutoffDate;
			}
			if (
				rec.earlyWindow &&
				rec.earlyWindow.status !== "unavailable" &&
				ISO_DATE_RE.test(rec.earlyWindow.cutoffDate) &&
				rec.earlyWindow.cutoffDate > latest
			) {
				latest = rec.earlyWindow.cutoffDate;
			}
		}
	}
	return latest;
}

export function getDuelLatestCutoffIso(rounds: RoundOutcome[], fallbackIso?: string): string {
	let latest = "";
	for (const round of rounds) {
		for (const rec of [round.blueRecord, round.redRecord]) {
			if (rec.status !== "unavailable" && ISO_DATE_RE.test(rec.cutoffDate) && rec.cutoffDate > latest) {
				latest = rec.cutoffDate;
			}
		}
	}
	return latest || fallbackIso || getDatasetLatestCutoffIso();
}
