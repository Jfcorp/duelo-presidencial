import { SITE_CONFIG } from "../config/site";
import { getChampionAvatarSrc, getWinnerAvatarSrc, type MandateSummary } from "../data/mandates";
import {
	ONGOING_WINDOW_DAYS,
	formatCutoffDate,
	type IndicatorId,
	type RoundOutcome,
	type WindowMode,
} from "../data/duel";

export type ShareCardFormat = "9:16" | "4:5";

export interface ShareCardVerdictDetail {
	blue: MandateSummary;
	red: MandateSummary;
	rounds: RoundOutcome[];
	tally: {
		blue: number;
		red: number;
		winner: "blue" | "red" | "tie";
		comparableRounds: number;
	};
	windowMode: WindowMode;
	isProvisional: boolean;
	shareUrl: string;
}

export interface RenderedShareCard {
	blob: Blob;
	file: File;
	width: number;
	height: number;
	format: ShareCardFormat;
}

const COLORS = {
	paper: "#ffd23f",
	paperDark: "#e9b800",
	cream: "#fff6d6",
	ink: "#0a2a6b",
	red: "#e4262c",
	redInk: "#b0181e",
	blue: "#1f4fd8",
	tie: "#364360",
	gr: "#4b5875",
	white: "#ffffff",
	goldLight: "#ffe680",
};

const DISPLAY_FONT = '"Alfa Slab One", "Arial Black", Impact, serif';
const SANS_FONT = '"Barlow Condensed", Arial, sans-serif';

const avatarImageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadAvatarImage(src: string): Promise<HTMLImageElement | null> {
	const existing = avatarImageCache.get(src);
	if (existing) return existing;

	const promise = new Promise<HTMLImageElement | null>((resolve) => {
		const img = new Image();
		img.decoding = "async";
		img.onload = () => resolve(img);
		img.onerror = () => resolve(null);
		img.src = src;
	});
	avatarImageCache.set(src, promise);
	return promise;
}

function formatCompactNumber(n: number, maxDecimals = 1): string {
	return Math.abs(n).toLocaleString("es-CO", { maximumFractionDigits: maxDecimals });
}

function formatShareTileReadout(
	round: RoundOutcome,
	side: "blue" | "red",
): { metricText: string; subtext: string } {
	const rec = side === "blue" ? round.blueRecord : round.redRecord;
	const val = side === "blue" ? round.blueValue : round.redValue;
	const { id, shortUnit } = round.indicator;

	if (val === null || rec.status === "unavailable") {
		return { metricText: "Sin dato", subtext: "No comparable" };
	}

	const absFmt = formatCompactNumber(val, 1);
	const isZero = Math.abs(val) < 0.05;
	const hasRange = rec.startValue != null && rec.endValue != null;
	const startFmt = hasRange ? formatCompactNumber(rec.startValue!, 1) : "";
	const endFmt = hasRange ? formatCompactNumber(rec.endValue!, 1) : "";

	if (id === "salario_minimo") {
		if (isZero) return { metricText: "Sin cambio", subtext: "en poder de compra" };
		return {
			metricText: val > 0 ? `Ganó ${absFmt}%` : `Perdió ${absFmt}%`,
			subtext: "en poder de compra",
		};
	}

	if (id === "dolar") {
		const sub = hasRange
			? `de $${formatCompactNumber(rec.startValue!, 0)} a $${formatCompactNumber(rec.endValue!, 0)}`
			: "precio del dólar";
		if (isZero) return { metricText: "Sin cambio", subtext: sub };
		return {
			metricText: val > 0 ? `Subió ${absFmt}%` : `Bajó ${absFmt}%`,
			subtext: sub,
		};
	}

	if (id === "gasolina") {
		const sub = hasRange
			? `de $${formatCompactNumber(rec.startValue!, 0)} a $${formatCompactNumber(rec.endValue!, 0)}`
			: "precio por galón";
		if (isZero) return { metricText: "Sin cambio", subtext: sub };
		return {
			metricText: val > 0 ? `Subió ${absFmt}%` : `Bajó ${absFmt}%`,
			subtext: sub,
		};
	}

	const unitLabel =
		shortUnit === "%"
			? "%"
			: shortUnit === "pts"
				? absFmt === "1"
					? " pt"
					: " pts"
				: ` ${shortUnit}`;

	const metricText = isZero
		? "Sin cambio"
		: val > 0
			? `Subió ${absFmt}${unitLabel}`
			: `Bajó ${absFmt}${unitLabel}`;

	const pctRangeIndicators: IndicatorId[] = ["inflacion", "desempleo", "pib", "deuda", "tasa_politica", "pobreza", "ied", "agro"];
	if (hasRange && pctRangeIndicators.includes(id)) {
		return { metricText, subtext: `de ${startFmt}% a ${endFmt}%` };
	}

	const fallbackSubtext: Partial<Record<IndicatorId, string>> = {
		inflacion: "costo de vida",
		desempleo: "tasa de desempleo",
		seguridad: hasRange ? `de ${startFmt} a ${endFmt} / 100k` : "homicidios / 100 mil",
		pib: "crecimiento del PIB",
		deuda: "deuda (% del PIB)",
		tasa_politica: "tasa de interés",
		pobreza: "pobreza monetaria",
		ied: "inversión (% del PIB)",
		educacion: hasRange ? `de ${formatCompactNumber(rec.startValue!, 0)} a ${formatCompactNumber(rec.endValue!, 0)} PISA` : "puntaje PISA",
		agro: "crecimiento del agro",
		turismo: "visitantes al país",
	};

	return {
		metricText,
		subtext: fallbackSubtext[id] ?? "",
	};
}

function shortIndicatorLabel(id: IndicatorId, fallbackTitle: string): string {
	const map: Partial<Record<IndicatorId, string>> = {
		inflacion: "Inflación",
		desempleo: "Desempleo",
		seguridad: "Seguridad",
		pib: "Crecimiento",
		dolar: "Dólar",
		deuda: "Deuda pública",
		salario_minimo: "Salario mínimo",
		tasa_politica: "Tasa interés",
		gasolina: "Gasolina",
		pobreza: "Pobreza",
		ied: "Inversión ext.",
		educacion: "Educación PISA",
		agro: "Agro",
		turismo: "Turismo",
	};
	return map[id] ?? fallbackTitle;
}

function formatSpanishList(items: string[]): string {
	if (items.length === 0) return "";
	if (items.length === 1) return items[0];
	if (items.length === 2) return `${items[0]} y ${items[1]}`;
	const shown = items.slice(0, 3);
	return `${shown.slice(0, -1).join(", ")} y ${shown[shown.length - 1]}`;
}

export function buildVerdictHookLine(detail: ShareCardVerdictDetail): string {
	const { blue, red, rounds, tally, isProvisional } = detail;
	if (tally.winner === "tie") {
		if (tally.comparableRounds === 0) {
			return `${blue.shortName} y ${red.shortName}: sin rondas comparables en este corte oficial`;
		}
		return `${blue.shortName} y ${red.shortName} empataron ${tally.blue} a ${tally.red} en ${tally.comparableRounds} rondas comparables`;
	}

	const winnerMandate = tally.winner === "blue" ? blue : red;
	const loserMandate = tally.winner === "blue" ? red : blue;
	const winPts = tally.winner === "blue" ? tally.blue : tally.red;
	const losePts = tally.winner === "blue" ? tally.red : tally.blue;

	const wonTopics = rounds
		.filter((r) => r.comparable && r.winner === tally.winner)
		.map((r) => shortIndicatorLabel(r.indicator.id, r.indicator.title).toLowerCase());

	const topicsStr = wonTopics.length > 0 ? ` en ${formatSpanishList(wonTopics)}` : "";
	const provSuffix = isProvisional ? " (parcial)" : "";
	return `${winnerMandate.shortName} le ganó ${winPts} a ${losePts} a ${loserMandate.shortName}${topicsStr}${provSuffix}`;
}

export interface HighlightStatTile {
	round: RoundOutcome;
	featuredSide: "blue" | "red" | null;
	featuredMandate: MandateSummary | null;
	metricText: string;
	subtext: string;
	isUnavailable: boolean;
}

export function pickHighlightTiles(detail: ShareCardVerdictDetail): HighlightStatTile[] {
	const { blue, red, rounds, tally } = detail;
	const picked: RoundOutcome[] = [];

	// 1. Winner-won comparable rounds first
	if (tally.winner !== "tie") {
		for (const r of rounds) {
			if (r.comparable && r.winner === tally.winner && picked.length < 3) {
				picked.push(r);
			}
		}
	}

	// 2. Pad from remaining comparable rounds
	for (const r of rounds) {
		if (r.comparable && !picked.includes(r) && picked.length < 3) {
			picked.push(r);
		}
	}

	// 3. Pad from remaining uncomparable rounds if < 3 comparable rounds exist
	for (const r of rounds) {
		if (!picked.includes(r) && picked.length < 3) {
			picked.push(r);
		}
	}

	return picked.slice(0, 3).map((round) => {
		if (!round.comparable) {
			return {
				round,
				featuredSide: null,
				featuredMandate: null,
				metricText: "Sin dato",
				subtext: "No comparable",
				isUnavailable: true,
			};
		}

		let side: "blue" | "red" = "blue";
		if (round.winner === "blue" || round.winner === "red") {
			side = round.winner;
		} else if (tally.winner === "red") {
			side = "red";
		}

		const mandate = side === "blue" ? blue : red;
		const readout = formatShareTileReadout(round, side);

		return {
			round,
			featuredSide: side,
			featuredMandate: mandate,
			metricText: readout.metricText,
			subtext: readout.subtext,
			isUnavailable: false,
		};
	});
}

function drawPosterRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	fill: string,
	shadowColor = COLORS.ink,
	shadowOffset = 6,
	borderWidth = 4,
) {
	if (shadowOffset > 0) {
		ctx.fillStyle = shadowColor;
		ctx.fillRect(x + shadowOffset, y + shadowOffset, w, h);
	}
	ctx.fillStyle = fill;
	ctx.fillRect(x, y, w, h);
	if (borderWidth > 0) {
		ctx.lineWidth = borderWidth;
		ctx.strokeStyle = COLORS.ink;
		ctx.strokeRect(x, y, w, h);
	}
}

function drawStripeFill(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
	baseColor: string,
	mode: "blue" | "red" | "tie" | "unavailable",
) {
	ctx.save();
	ctx.beginPath();
	ctx.rect(x, y, w, h);
	ctx.clip();

	ctx.fillStyle = baseColor;
	ctx.fillRect(x, y, w, h);

	ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
	ctx.lineWidth = mode === "tie" ? 3 : 4;

	if (mode === "tie") {
		for (let sx = x; sx < x + w; sx += 14) {
			ctx.beginPath();
			ctx.moveTo(sx, y);
			ctx.lineTo(sx, y + h);
			ctx.stroke();
		}
	} else {
		const dir = mode === "blue" ? 1 : -1;
		for (let offset = -h; offset < w + h; offset += 14) {
			ctx.beginPath();
			if (dir > 0) {
				ctx.moveTo(x + offset, y);
				ctx.lineTo(x + offset + h, y + h);
			} else {
				ctx.moveTo(x + offset + h, y);
				ctx.lineTo(x + offset, y + h);
			}
			ctx.stroke();
		}
	}
	ctx.restore();
}

function drawAvatarContained(
	ctx: CanvasRenderingContext2D,
	img: HTMLImageElement | null,
	boxX: number,
	boxY: number,
	boxW: number,
	boxH: number,
	fallbackLabel: string,
) {
	if (!img || !img.naturalWidth || !img.naturalHeight) {
		ctx.fillStyle = COLORS.ink;
		ctx.font = `700 28px ${DISPLAY_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(fallbackLabel, boxX + boxW / 2, boxY + boxH / 2);
		return;
	}
	const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
	const dw = img.naturalWidth * scale;
	const dh = img.naturalHeight * scale;
	const dx = boxX + (boxW - dw) / 2;
	const dy = boxY + (boxH - dh);
	ctx.drawImage(img, dx, dy, dw, dh);
}

function drawSunburst(
	ctx: CanvasRenderingContext2D,
	cx: number,
	cy: number,
	radius: number,
	clipX: number,
	clipY: number,
	clipW: number,
	clipH: number,
) {
	ctx.save();
	ctx.beginPath();
	ctx.rect(clipX, clipY, clipW, clipH);
	ctx.clip();

	const rayCount = 24;
	const step = (Math.PI * 2) / rayCount;
	for (let i = 0; i < rayCount; i++) {
		ctx.beginPath();
		ctx.moveTo(cx, cy);
		ctx.arc(cx, cy, radius, i * step, (i + 1) * step);
		ctx.closePath();
		ctx.fillStyle = i % 2 === 0 ? "#ffd23f" : "#f4be17";
		ctx.fill();
	}
	ctx.restore();
}

function drawTricolorSash(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	w: number,
	h: number,
) {
	ctx.fillStyle = COLORS.paper;
	ctx.fillRect(x, y, w * 0.5, h);
	ctx.fillStyle = COLORS.blue;
	ctx.fillRect(x + w * 0.5, y, w * 0.25, h);
	ctx.fillStyle = COLORS.red;
	ctx.fillRect(x + w * 0.75, y, w * 0.25, h);
}

function drawIndicatorIcon(
	ctx: CanvasRenderingContext2D,
	id: IndicatorId,
	cx: number,
	cy: number,
	size: number,
) {
	ctx.save();
	ctx.strokeStyle = COLORS.ink;
	ctx.fillStyle = COLORS.paper;
	ctx.lineWidth = 3.5;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";

	const r = size * 0.42;

	switch (id) {
		case "dolar":
		case "ied":
		case "salario_minimo": {
			ctx.beginPath();
			ctx.arc(cx, cy, r, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = COLORS.ink;
			ctx.font = `800 ${Math.round(size * 0.52)}px ${DISPLAY_FONT}`;
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("$", cx, cy + 2);
			break;
		}
		case "inflacion":
		case "gasolina":
		case "pobreza": {
			// Shopping basket / price tag shape
			ctx.beginPath();
			ctx.moveTo(cx - r * 0.9, cy - r * 0.15);
			ctx.lineTo(cx + r * 0.9, cy - r * 0.15);
			ctx.lineTo(cx + r * 0.65, cy + r * 0.85);
			ctx.lineTo(cx - r * 0.65, cy + r * 0.85);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(cx - r * 0.45, cy - r * 0.15);
			ctx.lineTo(cx, cy - r * 0.85);
			ctx.lineTo(cx + r * 0.45, cy - r * 0.15);
			ctx.stroke();
			break;
		}
		case "desempleo": {
			// Briefcase
			ctx.fillRect(cx - r * 0.9, cy - r * 0.4, r * 1.8, r * 1.2);
			ctx.strokeRect(cx - r * 0.9, cy - r * 0.4, r * 1.8, r * 1.2);
			ctx.beginPath();
			ctx.moveTo(cx - r * 0.4, cy - r * 0.4);
			ctx.lineTo(cx - r * 0.4, cy - r * 0.8);
			ctx.lineTo(cx + r * 0.4, cy - r * 0.8);
			ctx.lineTo(cx + r * 0.4, cy - r * 0.4);
			ctx.stroke();
			break;
		}
		case "seguridad": {
			// Shield
			ctx.beginPath();
			ctx.moveTo(cx, cy - r * 0.95);
			ctx.lineTo(cx + r * 0.85, cy - r * 0.55);
			ctx.lineTo(cx + r * 0.7, cy + r * 0.3);
			ctx.lineTo(cx, cy + r * 0.95);
			ctx.lineTo(cx - r * 0.7, cy + r * 0.3);
			ctx.lineTo(cx - r * 0.85, cy - r * 0.55);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			break;
		}
		default: {
			// Rising trend bars / chart
			const bw = r * 0.42;
			const heights = [r * 0.6, r * 1.05, r * 1.5];
			for (let i = 0; i < 3; i++) {
				const bx = cx - r * 0.85 + i * (bw + 5);
				const bh = heights[i];
				const by = cy + r * 0.8 - bh;
				ctx.fillRect(bx, by, bw, bh);
				ctx.strokeRect(bx, by, bw, bh);
			}
			break;
		}
	}

	ctx.restore();
}

function fitTextSingleLine(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	maxFontPx: number,
	minFontPx: number,
	weight: string,
	family: string,
): number {
	let size = maxFontPx;
	while (size > minFontPx) {
		ctx.font = `${weight} ${size}px ${family}`;
		if (ctx.measureText(text).width <= maxWidth) break;
		size -= 2;
	}
	return size;
}

function wrapTextLines(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	maxLines = 2,
): string[] {
	const words = text.split(/\s+/).filter(Boolean);
	const lines: string[] = [];
	let current = "";
	for (const word of words) {
		const candidate = current ? `${current} ${word}` : word;
		if (ctx.measureText(candidate).width <= maxWidth) {
			current = candidate;
		} else {
			if (current) lines.push(current);
			current = word;
			if (lines.length === maxLines - 1) break;
		}
	}
	if (current && lines.length < maxLines) {
		const usedWords = lines.join(" ").split(/\s+/).filter(Boolean).length;
		const rest = words.slice(usedWords).join(" ");
		let lastLine = rest;
		while (ctx.measureText(lastLine).width > maxWidth && lastLine.length > 4) {
			lastLine = `${lastLine.slice(0, -4)}…`;
		}
		lines.push(lastLine);
	}
	return lines;
}

function collectSourcesSummary(rounds: RoundOutcome[]): { cutoffLabel: string; institutions: string } {
	let latestIso: string = SITE_CONFIG.dataCutoffIso;
	const institutions: string[] = [];
	for (const r of rounds) {
		for (const rec of [r.blueRecord, r.redRecord]) {
			if (rec.cutoffDate > latestIso) latestIso = rec.cutoffDate;
			const cleanInst = rec.institution.split("/")[0].trim();
			if (cleanInst && !institutions.includes(cleanInst)) {
				institutions.push(cleanInst);
			}
		}
	}
	const topInst = institutions.slice(0, 3).join(" · ") || "DANE · Banco de la República";
	return {
		cutoffLabel: formatCutoffDate(latestIso),
		institutions: topInst,
	};
}

export async function renderShareCardBlob(
	detail: ShareCardVerdictDetail,
	format: ShareCardFormat,
): Promise<RenderedShareCard> {
	if (typeof document !== "undefined" && document.fonts?.ready) {
		await document.fonts.ready;
	}

	const width = 1080;
	const height = format === "9:16" ? 1920 : 1350;
	const isTall = format === "9:16";

	const isTie = detail.tally.winner === "tie";
	const isBlueWinner = detail.tally.winner === "blue";
	const [blueImg, redImg] = await Promise.all([
		loadAvatarImage(
			!isTie && isBlueWinner ? getWinnerAvatarSrc(detail.blue) : getChampionAvatarSrc(detail.blue),
		),
		loadAvatarImage(
			!isTie && !isBlueWinner ? getWinnerAvatarSrc(detail.red) : getChampionAvatarSrc(detail.red),
		),
	]);

	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) {
		throw new Error("No se pudo inicializar el lienzo 2D para generar la imagen.");
	}

	// 1. Background halftone poster paper
	ctx.fillStyle = COLORS.paper;
	ctx.fillRect(0, 0, width, height);
	ctx.fillStyle = COLORS.paperDark;
	for (let y = 14; y < height; y += 22) {
		for (let x = 14; x < width; x += 22) {
			ctx.beginPath();
			ctx.arc(x, y, 2, 0, Math.PI * 2);
			ctx.fill();
		}
	}

	const pad = 40;
	const cardW = width - pad * 2;
	const headerH = isTall ? 88 : 72;
	const sashH = 8;

	// Outer frame box
	drawPosterRect(ctx, pad, pad, cardW, height - pad * 2, COLORS.cream, COLORS.ink, 10, 5);

	// Top Masthead Bar + Tricolor Sash
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(pad, pad, cardW, headerH);
	ctx.fillStyle = COLORS.paper;
	ctx.font = `800 ${isTall ? 36 : 30}px ${DISPLAY_FONT}`;
	ctx.textAlign = "left";
	ctx.textBaseline = "middle";
	ctx.fillText("★ DUELO PRESIDENCIAL", pad + 28, pad + headerH / 2 + 1);

	// Right pill inside masthead
	const pillText = "MI VEREDICTO";
	ctx.font = `800 ${isTall ? 21 : 18}px ${SANS_FONT}`;
	const pillW = ctx.measureText(pillText).width + 28;
	const pillH = isTall ? 38 : 32;
	const pillX = pad + cardW - 26 - pillW;
	const pillY = pad + (headerH - pillH) / 2;
	ctx.fillStyle = COLORS.red;
	ctx.fillRect(pillX, pillY, pillW, pillH);
	ctx.fillStyle = COLORS.white;
	ctx.textAlign = "center";
	ctx.fillText(pillText, pillX + pillW / 2, pillY + pillH / 2 + 1);

	drawTricolorSash(ctx, pad + 3, pad + headerH, cardW - 6, sashH);
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(pad, pad + headerH + sashH, cardW, 3);

	// Optional status chips row (provisional / equal window)
	let cursorY = pad + headerH + sashH + (isTall ? 22 : 14);
	const chips: Array<{ text: string; bg: string; fg: string }> = [];
	if (detail.isProvisional) {
		chips.push({
			text: "⏳ RESULTADO PROVISIONAL: GOBIERNO EN CURSO",
			bg: COLORS.paper,
			fg: COLORS.ink,
		});
	}
	if (detail.windowMode === "equal-window") {
		chips.push({
			text: `◷ MISMO TIEMPO DE GOBIERNO (~${ONGOING_WINDOW_DAYS} DÍAS)`,
			bg: COLORS.ink,
			fg: COLORS.paper,
		});
	}
	const hasChips = chips.length > 0;
	if (hasChips) {
		let cx = pad + 24;
		ctx.font = `800 18px ${SANS_FONT}`;
		for (const chip of chips) {
			const tw = ctx.measureText(chip.text).width + 24;
			drawPosterRect(ctx, cx, cursorY, tw, 34, chip.bg, COLORS.ink, 0, 2);
			ctx.fillStyle = chip.fg;
			ctx.textAlign = "left";
			ctx.textBaseline = "middle";
			ctx.fillText(chip.text, cx + 12, cursorY + 17);
			cx += tw + 12;
		}
		cursorY += 44;
	}

	// SECTION 1: CONTENDERS (balanced heights for 9:16 & 4:5 with zero bottom gap)
	const stageX = pad + 24;
	const stageW = cardW - 48;
	const stageH = isTall ? (hasChips ? 556 : 596) : (hasChips ? 304 : 332);
	drawPosterRect(ctx, stageX, cursorY, stageW, stageH, COLORS.paper, COLORS.ink, 0, 4);

	if (detail.tally.winner === "tie") {
		// Dual balanced layout
		drawSunburst(
			ctx,
			stageX + stageW / 2,
			cursorY + stageH * 0.55,
			stageW * 0.72,
			stageX + 4,
			cursorY + 4,
			stageW - 8,
			stageH - 8,
		);

		const halfW = (stageW - 84) / 2;
		drawAvatarContained(
			ctx,
			blueImg,
			stageX + 24,
			cursorY + 18,
			halfW,
			stageH - 102,
			detail.blue.shortName,
		);
		drawAvatarContained(
			ctx,
			redImg,
			stageX + stageW - halfW - 24,
			cursorY + 18,
			halfW,
			stageH - 102,
			detail.red.shortName,
		);

		// Center VS (aligned to unified -2deg tilt)
		ctx.save();
		ctx.translate(stageX + stageW / 2, cursorY + stageH * 0.43);
		ctx.rotate(-0.035);
		ctx.fillStyle = COLORS.ink;
		ctx.font = `900 ${isTall ? 74 : 56}px ${DISPLAY_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("VS", 5, 5);
		ctx.fillStyle = COLORS.red;
		ctx.fillText("VS", 0, 0);
		ctx.restore();

		// Nameplates
		const plateH = 76;
		const plateY = cursorY + stageH - plateH - 14;
		drawPosterRect(ctx, stageX + 18, plateY, halfW, plateH, COLORS.white, COLORS.ink, 4, 3);
		drawPosterRect(
			ctx,
			stageX + stageW - halfW - 18,
			plateY,
			halfW,
			plateH,
			COLORS.white,
			COLORS.ink,
			4,
			3,
		);

		ctx.fillStyle = COLORS.blue;
		ctx.fillRect(stageX + 18, plateY, halfW, 24);
		ctx.fillStyle = COLORS.white;
		ctx.font = `800 16px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(`◆ AZUL · ${detail.blue.period}`, stageX + 18 + halfW / 2, plateY + 12);

		ctx.fillStyle = COLORS.ink;
		const bSize = fitTextSingleLine(ctx, detail.blue.shortName, halfW - 24, 32, 20, "800", DISPLAY_FONT);
		ctx.font = `800 ${bSize}px ${DISPLAY_FONT}`;
		ctx.fillText(detail.blue.shortName, stageX + 18 + halfW / 2, plateY + 51);

		ctx.fillStyle = COLORS.red;
		ctx.fillRect(stageX + stageW - halfW - 18, plateY, halfW, 24);
		ctx.fillStyle = COLORS.white;
		ctx.font = `800 16px ${SANS_FONT}`;
		ctx.fillText(`▲ ROJO · ${detail.red.period}`, stageX + stageW - halfW / 2 - 18, plateY + 12);

		ctx.fillStyle = COLORS.ink;
		const rSize = fitTextSingleLine(ctx, detail.red.shortName, halfW - 24, 32, 20, "800", DISPLAY_FONT);
		ctx.font = `800 ${rSize}px ${DISPLAY_FONT}`;
		ctx.fillText(detail.red.shortName, stageX + stageW - halfW / 2 - 18, plateY + 51);
	} else {
		const isBlueWinner = detail.tally.winner === "blue";
		const winner = isBlueWinner ? detail.blue : detail.red;
		const loser = isBlueWinner ? detail.red : detail.blue;
		const winnerImg = isBlueWinner ? blueImg : redImg;
		const loserImg = isBlueWinner ? redImg : blueImg;

		const winPanelW = Math.round(stageW * 0.62);
		const losePanelW = stageW - winPanelW;

		drawSunburst(
			ctx,
			stageX + winPanelW / 2,
			cursorY + stageH * 0.52,
			stageW * 0.68,
			stageX + 4,
			cursorY + 4,
			winPanelW - 4,
			stageH - 8,
		);

		// Divider & clean cream background for opponent
		ctx.fillStyle = COLORS.cream;
		ctx.fillRect(stageX + winPanelW, cursorY + 4, losePanelW - 4, stageH - 8);
		ctx.beginPath();
		ctx.moveTo(stageX + winPanelW, cursorY);
		ctx.lineTo(stageX + winPanelW, cursorY + stageH);
		ctx.lineWidth = 4;
		ctx.strokeStyle = COLORS.ink;
		ctx.stroke();

		// Clean Championship Badge (no noisy overlapping ellipses)
		drawPosterRect(ctx, stageX + winPanelW / 2 - 124, cursorY + 16, 248, 36, COLORS.ink, COLORS.red, 4, 2);
		ctx.fillStyle = COLORS.paper;
		ctx.font = `800 19px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("★ CAMPEÓN DEL DUELO", stageX + winPanelW / 2, cursorY + 34);

		// Subtle rival label on right panel
		ctx.fillStyle = COLORS.gr;
		ctx.font = `800 16px ${SANS_FONT}`;
		ctx.fillText("RIVAL", stageX + winPanelW + losePanelW / 2, cursorY + 30);

		// Winner avatar (larger)
		drawAvatarContained(
			ctx,
			winnerImg,
			stageX + 20,
			cursorY + 58,
			winPanelW - 40,
			stageH - 148,
			winner.shortName,
		);

		// Opponent avatar (smaller & dignified)
		drawAvatarContained(
			ctx,
			loserImg,
			stageX + winPanelW + 24,
			cursorY + (isTall ? 136 : 62),
			losePanelW - 48,
			stageH - (isTall ? 232 : 154),
			loser.shortName,
		);

		// Winner Nameplate with uniform tri-color sash
		const wPlateY = cursorY + stageH - 88;
		drawPosterRect(ctx, stageX + 18, wPlateY, winPanelW - 36, 74, COLORS.white, COLORS.ink, 4, 3);
		drawTricolorSash(ctx, stageX + 18, wPlateY, winPanelW - 36, 9);

		const wShape = isBlueWinner ? "◆ AZUL" : "▲ ROJO";
		ctx.fillStyle = isBlueWinner ? COLORS.blue : COLORS.redInk;
		ctx.font = `800 17px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(`${wShape} · ${winner.period}`, stageX + winPanelW / 2, wPlateY + 24);

		ctx.fillStyle = COLORS.ink;
		const wSize = fitTextSingleLine(ctx, winner.name, winPanelW - 56, 34, 20, "800", DISPLAY_FONT);
		ctx.font = `800 ${wSize}px ${DISPLAY_FONT}`;
		ctx.fillText(winner.name, stageX + winPanelW / 2, wPlateY + 53);

		// Opponent Nameplate
		const lPlateY = cursorY + stageH - 84;
		drawPosterRect(ctx, stageX + winPanelW + 16, lPlateY, losePanelW - 32, 70, COLORS.white, COLORS.ink, 3, 3);
		const lShape = isBlueWinner ? "▲ ROJO" : "◆ AZUL";
		ctx.fillStyle = isBlueWinner ? COLORS.red : COLORS.blue;
		ctx.fillRect(stageX + winPanelW + 16, lPlateY, losePanelW - 32, 22);
		ctx.fillStyle = COLORS.white;
		ctx.font = `800 15px ${SANS_FONT}`;
		ctx.fillText(`${lShape} · ${loser.period}`, stageX + winPanelW + losePanelW / 2, lPlateY + 11);

		ctx.fillStyle = COLORS.ink;
		const lSize = fitTextSingleLine(ctx, loser.shortName, losePanelW - 48, 26, 17, "800", DISPLAY_FONT);
		ctx.font = `800 ${lSize}px ${DISPLAY_FONT}`;
		ctx.fillText(loser.shortName, stageX + winPanelW + losePanelW / 2, lPlateY + 48);
	}

	cursorY += stageH + (isTall ? 24 : 16);

	// SECTION 2: CLEAN MONUMENTAL SCOREBOARD (no redundant repeated digits)
	const scoreBoxH = isTall ? 148 : 114;
	drawPosterRect(ctx, stageX, cursorY, stageW, scoreBoxH, COLORS.ink, COLORS.red, 5, 4);

	ctx.textBaseline = "middle";
	const scoreCenterY = cursorY + scoreBoxH / 2;

	// Blue contender left
	ctx.fillStyle = "#8eb0ff";
	ctx.font = `800 ${isTall ? 28 : 22}px ${DISPLAY_FONT}`;
	ctx.textAlign = "left";
	ctx.fillText(`◆ ${detail.blue.shortName.toUpperCase()}`, stageX + 28, scoreCenterY - 14);
	ctx.fillStyle = COLORS.cream;
	ctx.font = `700 ${isTall ? 20 : 17}px ${SANS_FONT}`;
	ctx.fillText(detail.blue.period, stageX + 28, scoreCenterY + 20);

	// Center Monumental Score
	ctx.fillStyle = COLORS.paper;
	ctx.font = `900 ${isTall ? 82 : 64}px ${DISPLAY_FONT}`;
	ctx.textAlign = "center";
	ctx.fillText(`${detail.tally.blue} — ${detail.tally.red}`, stageX + stageW / 2, scoreCenterY - 6);
	ctx.fillStyle = COLORS.cream;
	ctx.font = `800 ${isTall ? 16 : 14}px ${SANS_FONT}`;
	ctx.fillText(
		`${detail.tally.comparableRounds} DE ${detail.rounds.length} RONDAS COMPARABLES`,
		stageX + stageW / 2,
		scoreCenterY + (isTall ? 46 : 36),
	);

	// Red contender right
	ctx.fillStyle = "#ff9396";
	ctx.font = `800 ${isTall ? 28 : 22}px ${DISPLAY_FONT}`;
	ctx.textAlign = "right";
	ctx.fillText(`${detail.red.shortName.toUpperCase()} ▲`, stageX + stageW - 28, scoreCenterY - 14);
	ctx.fillStyle = COLORS.cream;
	ctx.font = `700 ${isTall ? 20 : 17}px ${SANS_FONT}`;
	ctx.fillText(detail.red.period, stageX + stageW - 28, scoreCenterY + 20);

	cursorY += scoreBoxH + (isTall ? 20 : 14);

	// 6 Round Rail (unified framed bar matching DuelArena)
	const sqW = stageW / 6;
	const sqH = isTall ? 128 : 98;
	drawPosterRect(ctx, stageX, cursorY, stageW, sqH, COLORS.cream, COLORS.ink, 4, 3);

	detail.rounds.forEach((r, idx) => {
		const sx = stageX + idx * sqW;
		const sy = cursorY;

		let mode: "blue" | "red" | "tie" | "unavailable" = "tie";
		let baseColor = COLORS.tie;
		let symbol = "=";
		let badgeLines: string[] = ["EMPATE"];

		if (!r.comparable) {
			mode = "unavailable";
			baseColor = COLORS.gr;
			symbol = "—";
			badgeLines = ["SIN DATO"];
		} else if (r.winner === "blue") {
			mode = "blue";
			baseColor = COLORS.blue;
			symbol = "◆";
			badgeLines = ["AZUL"];
		} else if (r.winner === "red") {
			mode = "red";
			baseColor = COLORS.red;
			symbol = "▲";
			badgeLines = ["ROJO"];
		}

		drawStripeFill(ctx, sx + 1.5, sy + 1.5, sqW - 3, sqH - 3, baseColor, mode);
		if (idx > 0) {
			ctx.beginPath();
			ctx.moveTo(sx, sy);
			ctx.lineTo(sx, sy + sqH);
			ctx.lineWidth = 3;
			ctx.strokeStyle = COLORS.ink;
			ctx.stroke();
		}

		ctx.fillStyle = COLORS.white;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.font = `800 ${isTall ? 26 : 22}px ${DISPLAY_FONT}`;
		ctx.fillText(symbol, sx + sqW / 2, sy + (isTall ? 28 : 20));

		ctx.font = `800 ${isTall ? 16 : 14}px ${SANS_FONT}`;
		ctx.fillText(badgeLines[0], sx + sqW / 2, sy + (isTall ? 56 : 43));

		// Bottom indicator strip inside cell
		const stripH = isTall ? 38 : 30;
		ctx.fillStyle = COLORS.cream;
		ctx.fillRect(sx + 2, sy + sqH - stripH - 2, sqW - 4, stripH);
		ctx.fillStyle = COLORS.ink;
		ctx.fillRect(sx + 2, sy + sqH - stripH - 2, sqW - 4, 2);
		const lbl = shortIndicatorLabel(r.indicator.id, r.indicator.title).toUpperCase();
		const lblSize = fitTextSingleLine(ctx, lbl, sqW - 14, 15, 11, "800", SANS_FONT);
		ctx.font = `800 ${lblSize}px ${SANS_FONT}`;
		ctx.fillText(lbl, sx + sqW / 2, sy + sqH - stripH / 2 - 1);
	});

	cursorY += sqH + (isTall ? 24 : 14);

	// SECTION 3: ONE-LINE VERDICT HOOK
	const hookText = buildVerdictHookLine(detail);
	const hookH = isTall ? 112 : 84;
	drawPosterRect(ctx, stageX, cursorY, stageW, hookH, COLORS.paper, COLORS.ink, 4, 3);

	ctx.fillStyle = COLORS.ink;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const singleHookSize = fitTextSingleLine(ctx, hookText, stageW - 48, isTall ? 34 : 27, 21, "800", SANS_FONT);
	ctx.font = `800 ${singleHookSize}px ${SANS_FONT}`;
	if (ctx.measureText(hookText).width <= stageW - 48) {
		ctx.fillText(hookText, stageX + stageW / 2, cursorY + hookH / 2);
	} else {
		ctx.font = `800 ${isTall ? 28 : 23}px ${SANS_FONT}`;
		const lines = wrapTextLines(ctx, hookText, stageW - 48, 2);
		const lineSpacing = isTall ? 34 : 27;
		const startY = cursorY + hookH / 2 - ((lines.length - 1) * lineSpacing) / 2;
		lines.forEach((line, li) => {
			ctx.fillText(line, stageX + stageW / 2, startY + li * lineSpacing);
		});
	}

	cursorY += hookH + (isTall ? 24 : 14);

	// SECTION 4: 3 LARGE NUMBERS WITH ICONS AND CLEAN LIGHT CARDS
	const tiles = pickHighlightTiles(detail);
	const tileGap = 16;
	const tileW = (stageW - tileGap * 2) / 3;
	const ctaH = isTall ? 116 : 82;
	const sourcesH = isTall ? 104 : 74;
	const bottomReserve = ctaH + sourcesH + (isTall ? 40 : 24);
	const tileH = Math.max(isTall ? 310 : 206, height - pad - cursorY - bottomReserve);

	tiles.forEach((tile, idx) => {
		const tx = stageX + idx * (tileW + tileGap);
		const ty = cursorY;
		drawPosterRect(ctx, tx, ty, tileW, tileH, COLORS.white, COLORS.ink, 4, 3);

		// Top corner color bar + subtle cream header band
		const accentH = 10;
		const headerBandH = isTall ? 44 : 36;
		const accentColor = tile.isUnavailable
			? COLORS.gr
			: tile.featuredSide === "blue"
				? COLORS.blue
				: COLORS.red;
		ctx.fillStyle = accentColor;
		ctx.fillRect(tx + 1.5, ty + 1.5, tileW - 3, accentH);

		ctx.fillStyle = COLORS.cream;
		ctx.fillRect(tx + 1.5, ty + accentH + 1.5, tileW - 3, headerBandH);
		ctx.fillStyle = COLORS.ink;
		ctx.fillRect(tx, ty + accentH + headerBandH, tileW, 2);

		ctx.fillStyle = tile.isUnavailable
			? COLORS.gr
			: tile.featuredSide === "blue"
				? COLORS.blue
				: COLORS.redInk;
		ctx.font = `800 ${isTall ? 20 : 17}px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		const ribbonText = tile.isUnavailable
			? "— SIN DATO"
			: `${tile.featuredSide === "blue" ? "◆" : "▲"} ${tile.featuredMandate?.shortName.toUpperCase() ?? ""}`;
		ctx.fillText(ribbonText, tx + tileW / 2, ty + accentH + headerBandH / 2 + 1);

		const bodyTop = ty + accentH + headerBandH;
		const bodyH = tileH - accentH - headerBandH;

		// Icon
		const iconSize = isTall ? 60 : 42;
		drawIndicatorIcon(ctx, tile.round.indicator.id, tx + tileW / 2, bodyTop + bodyH * 0.22, iconSize);

		// Indicator title
		ctx.fillStyle = COLORS.gr;
		const titleLabel = shortIndicatorLabel(tile.round.indicator.id, tile.round.indicator.title).toUpperCase();
		const titleFont = fitTextSingleLine(ctx, titleLabel, tileW - 24, isTall ? 20 : 16, 13, "800", SANS_FONT);
		ctx.font = `800 ${titleFont}px ${SANS_FONT}`;
		ctx.fillText(titleLabel, tx + tileW / 2, bodyTop + bodyH * 0.46);

		// Large plain-language metric (e.g., "Perdió 0,8%", "Bajó 13 pts", "Subió 48%")
		ctx.fillStyle = tile.isUnavailable ? COLORS.gr : COLORS.ink;
		const numFont = fitTextSingleLine(
			ctx,
			tile.metricText,
			tileW - 24,
			tile.isUnavailable ? 24 : isTall ? 40 : 32,
			16,
			"900",
			DISPLAY_FONT,
		);
		ctx.font = `900 ${numFont}px ${DISPLAY_FONT}`;
		ctx.fillText(tile.metricText, tx + tileW / 2, bodyTop + bodyH * 0.68);

		// Short plain-language clarifier (e.g., "en poder de compra", "de 19,2% a 6,2%")
		if (tile.subtext) {
			ctx.fillStyle = COLORS.gr;
			const subFont = fitTextSingleLine(ctx, tile.subtext, tileW - 24, isTall ? 19 : 15, 12, "700", SANS_FONT);
			ctx.font = `700 ${subFont}px ${SANS_FONT}`;
			ctx.fillText(tile.subtext, tx + tileW / 2, bodyTop + bodyH * 0.87);
		}
	});

	cursorY += tileH + (isTall ? 22 : 12);

	// SECTION 5 & 6: SOURCES STRIP + TRICOLOR SASH + CTA FOOTER
	const sources = collectSourcesSummary(detail.rounds);
	const cleanSiteUrl = SITE_CONFIG.siteUrl.replace(/^https?:\/\//, "");
	const ctaY = height - pad - ctaH;

	// Dashed divider above sources
	ctx.save();
	ctx.setLineDash([8, 6]);
	ctx.beginPath();
	ctx.moveTo(stageX, cursorY);
	ctx.lineTo(stageX + stageW, cursorY);
	ctx.lineWidth = 2;
	ctx.strokeStyle = COLORS.ink;
	ctx.stroke();
	ctx.restore();

	const srcBandCenter = cursorY + (ctaY - sashH - cursorY) / 2;
	ctx.fillStyle = COLORS.ink;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const sourceLine = `Datos al ${sources.cutoffLabel} · ${sources.institutions}`;
	const srcSize = fitTextSingleLine(ctx, sourceLine, stageW - 24, isTall ? 25 : 20, 15, "800", SANS_FONT);
	ctx.font = `800 ${srcSize}px ${SANS_FONT}`;
	ctx.fillText(sourceLine, stageX + stageW / 2, srcBandCenter - (isTall ? 16 : 12));

	ctx.fillStyle = COLORS.gr;
	ctx.font = `700 ${isTall ? 22 : 18}px ${SANS_FONT}`;
	ctx.fillText(cleanSiteUrl, stageX + stageW / 2, srcBandCenter + (isTall ? 18 : 13));

	// Tricolor Sash + CTA Footer
	drawTricolorSash(ctx, pad + 3, ctaY - sashH, cardW - 6, sashH);
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(pad, ctaY, cardW, ctaH);
	ctx.fillStyle = COLORS.paper;
	const ctaText = "¿Tú a quién le das la ronda? Arma tu duelo";
	const ctaSize = fitTextSingleLine(ctx, ctaText, cardW - 48, isTall ? 34 : 26, 20, "800", DISPLAY_FONT);
	ctx.font = `800 ${ctaSize}px ${DISPLAY_FONT}`;
	ctx.fillText(ctaText, pad + cardW / 2, ctaY + ctaH / 2 + 1);

	const blob = await new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((result) => {
			if (!result) {
				reject(new Error("No se pudo exportar el PNG desde el canvas."));
				return;
			}
			resolve(result);
		}, "image/png");
	});

	const suffix = format === "9:16" ? "9x16" : "4x5";
	const filename = `duelo-${detail.blue.slug}-vs-${detail.red.slug}-${suffix}.png`;
	const file = new File([blob], filename, { type: "image/png" });

	return {
		blob,
		file,
		width,
		height,
		format,
	};
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
	const objectUrl = URL.createObjectURL(blob);
	try {
		const link = document.createElement("a");
		link.href = objectUrl;
		link.download = filename;
		link.rel = "noopener";
		document.body.appendChild(link);
		link.click();
		link.remove();
	} finally {
		setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
	}
}

export async function shareOrDownloadCard(
	detail: ShareCardVerdictDetail,
	format: ShareCardFormat,
	mode: "share" | "download",
): Promise<{ status: "shared" | "downloaded"; filename: string }> {
	const rendered = await renderShareCardBlob(detail, format);
	const shareTitle = `${detail.blue.shortName} vs ${detail.red.shortName} — Duelo Presidencial`;
	const shareText = `${buildVerdictHookLine(detail)}. ¿Tú a quién le das la ronda?`;

	if (mode === "share" && typeof navigator !== "undefined" && typeof navigator.share === "function") {
		const shareData: ShareData = {
			files: [rendered.file],
			title: shareTitle,
			text: shareText,
			url: detail.shareUrl,
		};
		if (typeof navigator.canShare === "function" && navigator.canShare({ files: [rendered.file] })) {
			await navigator.share(shareData);
			return { status: "shared", filename: rendered.file.name };
		}
	}

	triggerBlobDownload(rendered.blob, rendered.file.name);
	return { status: "downloaded", filename: rendered.file.name };
}

export async function shareOrCopyDuelChallenge(
	detail: ShareCardVerdictDetail,
): Promise<"shared" | "copied"> {
	const title = `Te reto: ${detail.blue.shortName} vs ${detail.red.shortName} — Duelo Presidencial`;
	const text = `${buildVerdictHookLine(detail)}. ¿Tú a quién le das la ronda?`;

	if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
		try {
			await navigator.share({
				title,
				text,
				url: detail.shareUrl,
			});
			return "shared";
		} catch (error) {
			// Fall back to clipboard if user cancelled or share failed in desktop browser
			if (error instanceof DOMException && error.name === "AbortError") {
				throw error;
			}
		}
	}

	if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
		await navigator.clipboard.writeText(detail.shareUrl);
		return "copied";
	}

	throw new Error("No se pudo copiar ni compartir el enlace en este navegador.");
}
