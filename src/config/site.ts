export interface ReportErrorContext {
	page?: string;
	blue?: string;
	red?: string;
	indicator?: string;
}

const vercelHost =
	typeof process !== "undefined"
		? process.env?.VERCEL_PROJECT_PRODUCTION_URL || process.env?.VERCEL_URL
		: undefined;

const resolvedSiteUrl =
	(typeof import.meta !== "undefined" &&
		(import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.PUBLIC_SITE_URL) ||
	(typeof process !== "undefined" ? process.env?.PUBLIC_SITE_URL : undefined) ||
	(vercelHost ? `https://${vercelHost}` : undefined) ||
	"https://duelopresidencial.co";

const resolvedReportEmail =
	(typeof import.meta !== "undefined" &&
		(import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.PUBLIC_REPORT_EMAIL) ||
	(typeof process !== "undefined" ? process.env?.PUBLIC_REPORT_EMAIL : undefined) ||
	"duelopresidencial@gmail.com";

const resolvedReportIssueUrl =
	(typeof import.meta !== "undefined" &&
		(import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.PUBLIC_REPORT_ISSUE_URL) ||
	(typeof process !== "undefined" ? process.env?.PUBLIC_REPORT_ISSUE_URL : undefined) ||
	"";

export const SITE_CONFIG = {
	siteName: "Duelo Presidencial",
	siteUrl: resolvedSiteUrl.replace(/\/+$/, ""),
	dataCutoffIso: "2026-12-18",
	dataCutoffSeal: "Datos al 18 de diciembre de 2026",
	authorName: "Equipo Duelo Presidencial",
	fundingStatement:
		"Proyecto editorial independiente y autofinanciado, sin pauta electoral, sin partidos políticos ni financiación estatal.",
	independenceStatement:
		"Ningún partido, campaña ni entidad pública participa en la selección, cálculo o redacción de los indicadores.",
	reportErrorTarget: {
		email: resolvedReportEmail.trim(),
		issueUrl: resolvedReportIssueUrl.trim(),
	},
} as const;

export function buildReportErrorUrl(context?: ReportErrorContext): string {
	const details: string[] = [];
	if (context?.page) details.push(`Página: ${context.page}`);
	if (context?.blue || context?.red) {
		details.push(`Duelo: ${context.blue ?? "-"} vs ${context.red ?? "-"}`);
	}
	if (context?.indicator) details.push(`Indicador: ${context.indicator}`);

	const subject = details.length
		? `Corrección de datos (${details.join(" · ")})`
		: "Corrección de datos — Duelo Presidencial";

	const bodyLines = [
		"Describe el dato que consideras incorrecto o desactualizado:",
		"",
		...(details.length ? ["Contexto:", ...details.map((d) => `- ${d}`), ""] : []),
		"Fuente oficial de referencia (enlace o documento):",
		"",
	];
	const body = bodyLines.join("\n");

	if (SITE_CONFIG.reportErrorTarget.issueUrl.length > 0) {
		const url = new URL(SITE_CONFIG.reportErrorTarget.issueUrl);
		url.searchParams.set("title", subject);
		url.searchParams.set("body", body);
		return url.toString();
	}

	if (SITE_CONFIG.reportErrorTarget.email.length > 0) {
		return `mailto:${SITE_CONFIG.reportErrorTarget.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
	}

	return "/datos/#reportar-error";
}
