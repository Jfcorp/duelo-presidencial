import { SITE_CONFIG } from "../config/site";
import { getChampionAvatarSrc, type MandateSummary } from "../data/mandates";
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

function formatCompactSignedMetric(value: number | null, unit: string, isUnavailable: boolean): string {
	if (value === null || isUnavailable) return "Sin dato comparable";
	if (value === 0) return "0%";
	const absVal = Math.abs(value);
	const formatted = absVal.toLocaleString("es-CO", { maximumFractionDigits: 1 });
	const sign = value < 0 ? "−" : "+";
	if (unit === "%") return `${sign}${formatted}%`;
	const singularPt = unit === "pts" && (absVal === 1 || formatted === "1");
	return `${sign}${formatted} ${singularPt ? "pt" : unit}`;
}

function shortIndicatorLabel(id: IndicatorId, fallbackTitle: string): string {
	const map: Partial<Record<IndicatorId, string>> = {
		inflacion: "Inflación",
		desempleo: "Desempleo",
		seguridad: "Seguridad",
		pib: "Crecimiento",
		dolar: "Dólar",
		deuda: "Deuda",
		salario_minimo: "Mínimo real",
		tasa_politica: "Tasa interés",
		gasolina: "Gasolina",
		pobreza: "Pobreza",
		ied: "IED",
		educacion: "PISA",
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
				metricText: "Sin dato comparable",
				isUnavailable: true,
			};
		}

		let side: "blue" | "red" = "blue";
		if (round.winner === "blue" || round.winner === "red") {
			side = round.winner;
		} else if (tally.winner === "red") {
			side = "red";
		}

		const val = side === "blue" ? round.blueValue : round.redValue;
		const status = side === "blue" ? round.blueRecord.status : round.redRecord.status;
		const mandate = side === "blue" ? blue : red;

		return {
			round,
			featuredSide: side,
			featuredMandate: mandate,
			metricText: formatCompactSignedMetric(val, round.indicator.shortUnit, status === "unavailable"),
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

function drawLaurelWreath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
	ctx.save();
	ctx.strokeStyle = COLORS.ink;
	ctx.fillStyle = COLORS.paper;
	ctx.lineWidth = 3;

	// Left and right laurel leaves along arc
	for (const side of [-1, 1]) {
		for (let i = 0; i < 5; i++) {
			const angle = Math.PI * 0.55 + i * 0.24;
			const lx = cx + Math.cos(angle) * r * side;
			const ly = cy + Math.sin(angle) * r * 0.55;
			ctx.save();
			ctx.translate(lx, ly);
			ctx.rotate(side * (0.4 + i * 0.15));
			ctx.beginPath();
			ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		}
	}
	ctx.restore();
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
	let latestIso = SITE_CONFIG.dataCutoffIso;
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

	const [blueImg, redImg] = await Promise.all([
		loadAvatarImage(getChampionAvatarSrc(detail.blue)),
		loadAvatarImage(getChampionAvatarSrc(detail.red)),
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

	const pad = 44;
	const cardW = width - pad * 2;
	const headerH = isTall ? 84 : 70;

	// Outer frame box
	drawPosterRect(ctx, pad, pad, cardW, height - pad * 2, COLORS.cream, COLORS.ink, 10, 5);

	// Top Masthead Bar
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(pad, pad, cardW, headerH);
	ctx.fillStyle = COLORS.paper;
	ctx.font = `800 ${isTall ? 34 : 30}px ${DISPLAY_FONT}`;
	ctx.textAlign = "left";
	ctx.textBaseline = "middle";
	ctx.fillText("★ DUELO PRESIDENCIAL", pad + 26, pad + headerH / 2);

	ctx.fillStyle = COLORS.white;
	ctx.font = `800 ${isTall ? 24 : 21}px ${SANS_FONT}`;
	ctx.textAlign = "right";
	ctx.fillText("MI VEREDICTO", pad + cardW - 26, pad + headerH / 2);

	// Optional status chips row (provisional / equal window)
	let cursorY = pad + headerH + (isTall ? 18 : 12);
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
	if (chips.length > 0) {
		let cx = pad + 22;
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
		cursorY += 46;
	}

	// SECTION 1: CONTENDERS (winner larger & prominent, opponent smaller & dignified; balanced on tie)
	const stageX = pad + 20;
	const stageW = cardW - 40;
	const stageH = isTall ? 510 : 320;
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

		const halfW = (stageW - 80) / 2;
		drawAvatarContained(
			ctx,
			blueImg,
			stageX + 24,
			cursorY + 16,
			halfW,
			stageH - 96,
			detail.blue.shortName,
		);
		drawAvatarContained(
			ctx,
			redImg,
			stageX + stageW - halfW - 24,
			cursorY + 16,
			halfW,
			stageH - 96,
			detail.red.shortName,
		);

		// Center VS
		ctx.save();
		ctx.translate(stageX + stageW / 2, cursorY + stageH * 0.44);
		ctx.rotate(-0.06);
		ctx.fillStyle = COLORS.ink;
		ctx.font = `900 ${isTall ? 72 : 56}px ${DISPLAY_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("VS", 5, 5);
		ctx.fillStyle = COLORS.red;
		ctx.fillText("VS", 0, 0);
		ctx.restore();

		// Nameplates
		const plateH = 74;
		const plateY = cursorY + stageH - plateH - 12;
		drawPosterRect(ctx, stageX + 16, plateY, halfW, plateH, COLORS.white, COLORS.ink, 4, 3);
		drawPosterRect(
			ctx,
			stageX + stageW - halfW - 16,
			plateY,
			halfW,
			plateH,
			COLORS.white,
			COLORS.ink,
			4,
			3,
		);

		ctx.fillStyle = COLORS.blue;
		ctx.fillRect(stageX + 16, plateY, halfW, 24);
		ctx.fillStyle = COLORS.white;
		ctx.font = `800 16px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(`◆ AZUL · ${detail.blue.period}`, stageX + 16 + halfW / 2, plateY + 12);

		ctx.fillStyle = COLORS.ink;
		const bSize = fitTextSingleLine(ctx, detail.blue.shortName, halfW - 20, 32, 20, "800", DISPLAY_FONT);
		ctx.font = `800 ${bSize}px ${DISPLAY_FONT}`;
		ctx.fillText(detail.blue.shortName, stageX + 16 + halfW / 2, plateY + 50);

		ctx.fillStyle = COLORS.red;
		ctx.fillRect(stageX + stageW - halfW - 16, plateY, halfW, 24);
		ctx.fillStyle = COLORS.white;
		ctx.font = `800 16px ${SANS_FONT}`;
		ctx.fillText(`▲ ROJO · ${detail.red.period}`, stageX + stageW - halfW / 2 - 16, plateY + 12);

		ctx.fillStyle = COLORS.ink;
		const rSize = fitTextSingleLine(ctx, detail.red.shortName, halfW - 20, 32, 20, "800", DISPLAY_FONT);
		ctx.font = `800 ${rSize}px ${DISPLAY_FONT}`;
		ctx.fillText(detail.red.shortName, stageX + stageW - halfW / 2 - 16, plateY + 50);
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
			stageW * 0.65,
			stageX + 4,
			cursorY + 4,
			winPanelW - 4,
			stageH - 8,
		);

		// Divider & dignified muted background for opponent
		ctx.fillStyle = COLORS.cream;
		ctx.fillRect(stageX + winPanelW, cursorY + 4, losePanelW - 4, stageH - 8);
		ctx.beginPath();
		ctx.moveTo(stageX + winPanelW, cursorY);
		ctx.lineTo(stageX + winPanelW, cursorY + stageH);
		ctx.lineWidth = 4;
		ctx.strokeStyle = COLORS.ink;
		ctx.stroke();

		// Uniform championship laurel badge
		drawLaurelWreath(ctx, stageX + winPanelW / 2, cursorY + 34, 70);
		drawPosterRect(ctx, stageX + winPanelW / 2 - 115, cursorY + 14, 230, 34, COLORS.ink, COLORS.red, 3, 2);
		ctx.fillStyle = COLORS.paper;
		ctx.font = `800 18px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText("★ CAMPEÓN DEL DUELO", stageX + winPanelW / 2, cursorY + 31);

		// Winner avatar (larger)
		drawAvatarContained(
			ctx,
			winnerImg,
			stageX + 20,
			cursorY + 48,
			winPanelW - 40,
			stageH - 134,
			winner.shortName,
		);

		// Opponent avatar (smaller & dignified)
		drawAvatarContained(
			ctx,
			loserImg,
			stageX + winPanelW + 26,
			cursorY + (isTall ? 130 : 66),
			losePanelW - 52,
			stageH - (isTall ? 225 : 156),
			loser.shortName,
		);

		// Winner Nameplate with uniform sash
		const wPlateY = cursorY + stageH - 86;
		drawPosterRect(ctx, stageX + 16, wPlateY, winPanelW - 32, 74, COLORS.white, COLORS.ink, 5, 3);
		// Uniform tri-color sash bar
		ctx.fillStyle = COLORS.paper;
		ctx.fillRect(stageX + 16, wPlateY, (winPanelW - 32) * 0.5, 10);
		ctx.fillStyle = COLORS.blue;
		ctx.fillRect(stageX + 16 + (winPanelW - 32) * 0.5, wPlateY, (winPanelW - 32) * 0.25, 10);
		ctx.fillStyle = COLORS.red;
		ctx.fillRect(stageX + 16 + (winPanelW - 32) * 0.75, wPlateY, (winPanelW - 32) * 0.25, 10);

		const wShape = isBlueWinner ? "◆ AZUL" : "▲ ROJO";
		ctx.fillStyle = isBlueWinner ? COLORS.blue : COLORS.red;
		ctx.font = `800 17px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(`${wShape} · ${winner.period}`, stageX + winPanelW / 2, wPlateY + 24);

		ctx.fillStyle = COLORS.ink;
		const wSize = fitTextSingleLine(ctx, winner.name, winPanelW - 52, 34, 20, "800", DISPLAY_FONT);
		ctx.font = `800 ${wSize}px ${DISPLAY_FONT}`;
		ctx.fillText(winner.name, stageX + winPanelW / 2, wPlateY + 53);

		// Opponent Nameplate
		const lPlateY = cursorY + stageH - 82;
		drawPosterRect(ctx, stageX + winPanelW + 14, lPlateY, losePanelW - 28, 70, COLORS.white, COLORS.ink, 4, 3);
		const lShape = isBlueWinner ? "▲ ROJO" : "◆ AZUL";
		ctx.fillStyle = isBlueWinner ? COLORS.red : COLORS.blue;
		ctx.fillRect(stageX + winPanelW + 14, lPlateY, losePanelW - 28, 22);
		ctx.fillStyle = COLORS.white;
		ctx.font = `800 15px ${SANS_FONT}`;
		ctx.fillText(`${lShape} · ${loser.period}`, stageX + winPanelW + losePanelW / 2, lPlateY + 11);

		ctx.fillStyle = COLORS.ink;
		const lSize = fitTextSingleLine(ctx, loser.shortName, losePanelW - 44, 26, 17, "800", DISPLAY_FONT);
		ctx.font = `800 ${lSize}px ${DISPLAY_FONT}`;
		ctx.fillText(loser.shortName, stageX + winPanelW + losePanelW / 2, lPlateY + 48);
	}

	cursorY += stageH + (isTall ? 26 : 16);

	// SECTION 2: GIANT SCORE + 6 ROUND SQUARES
	const scoreBoxH = isTall ? 156 : 122;
	drawPosterRect(ctx, stageX, cursorY, stageW, scoreBoxH, COLORS.ink, COLORS.red, 6, 4);

	ctx.textBaseline = "middle";
	const scoreCenterY = cursorY + scoreBoxH / 2;

	// Blue score left
	ctx.fillStyle = "#8eb0ff";
	ctx.font = `800 ${isTall ? 24 : 20}px ${SANS_FONT}`;
	ctx.textAlign = "left";
	ctx.fillText(`◆ ${detail.blue.shortName.toUpperCase()}`, stageX + 26, scoreCenterY - 22);
	ctx.fillStyle = COLORS.white;
	ctx.font = `900 ${isTall ? 68 : 54}px ${DISPLAY_FONT}`;
	ctx.fillText(String(detail.tally.blue), stageX + 26, scoreCenterY + 22);

	// Center Giant Score
	ctx.fillStyle = COLORS.paper;
	ctx.font = `900 ${isTall ? 88 : 68}px ${DISPLAY_FONT}`;
	ctx.textAlign = "center";
	ctx.fillText(`${detail.tally.blue} — ${detail.tally.red}`, stageX + stageW / 2, scoreCenterY + 2);

	// Red score right
	ctx.fillStyle = "#ff9396";
	ctx.font = `800 ${isTall ? 24 : 20}px ${SANS_FONT}`;
	ctx.textAlign = "right";
	ctx.fillText(`${detail.red.shortName.toUpperCase()} ▲`, stageX + stageW - 26, scoreCenterY - 22);
	ctx.fillStyle = COLORS.white;
	ctx.font = `900 ${isTall ? 68 : 54}px ${DISPLAY_FONT}`;
	ctx.fillText(String(detail.tally.red), stageX + stageW - 26, scoreCenterY + 22);

	cursorY += scoreBoxH + (isTall ? 20 : 14);

	// 6 Round Squares
	const sqGap = 12;
	const sqW = (stageW - sqGap * 5) / 6;
	const sqH = isTall ? 130 : 104;

	detail.rounds.forEach((r, idx) => {
		const sx = stageX + idx * (sqW + sqGap);
		const sy = cursorY;

		let mode: "blue" | "red" | "tie" | "unavailable" = "tie";
		let baseColor = COLORS.tie;
		let symbol = "=";
		let badgeLines: string[] = ["EMPATE"];

		if (!r.comparable) {
			mode = "unavailable";
			baseColor = COLORS.gr;
			symbol = "—";
			badgeLines = ["SIN DATO", "COMPARABLE"];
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

		ctx.fillStyle = COLORS.ink;
		ctx.fillRect(sx + 4, sy + 4, sqW, sqH);
		drawStripeFill(ctx, sx, sy, sqW, sqH, baseColor, mode);
		ctx.lineWidth = 3;
		ctx.strokeStyle = COLORS.ink;
		ctx.strokeRect(sx, sy, sqW, sqH);

		ctx.fillStyle = COLORS.white;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";

		if (badgeLines.length === 2) {
			ctx.font = `800 ${isTall ? 24 : 20}px ${DISPLAY_FONT}`;
			ctx.fillText(symbol, sx + sqW / 2, sy + (isTall ? 21 : 16));

			const line1Size = fitTextSingleLine(
				ctx,
				badgeLines[0],
				sqW - 14,
				isTall ? 15 : 13,
				10,
				"800",
				SANS_FONT,
			);
			ctx.font = `800 ${line1Size}px ${SANS_FONT}`;
			ctx.fillText(badgeLines[0], sx + sqW / 2, sy + (isTall ? 46 : 37));

			const line2Size = fitTextSingleLine(
				ctx,
				badgeLines[1],
				sqW - 14,
				isTall ? 14 : 12,
				9,
				"800",
				SANS_FONT,
			);
			ctx.font = `800 ${line2Size}px ${SANS_FONT}`;
			ctx.fillText(badgeLines[1], sx + sqW / 2, sy + (isTall ? 65 : 53));
		} else {
			ctx.font = `800 ${isTall ? 28 : 24}px ${DISPLAY_FONT}`;
			ctx.fillText(symbol, sx + sqW / 2, sy + (isTall ? 28 : 22));

			ctx.font = `800 ${isTall ? 17 : 15}px ${SANS_FONT}`;
			ctx.fillText(badgeLines[0], sx + sqW / 2, sy + (isTall ? 60 : 48));
		}

		// Bottom indicator pill inside square
		ctx.fillStyle = "rgba(255, 246, 214, 0.94)";
		ctx.fillRect(sx + 6, sy + sqH - (isTall ? 44 : 36), sqW - 12, isTall ? 36 : 30);
		ctx.fillStyle = COLORS.ink;
		const lbl = shortIndicatorLabel(r.indicator.id, r.indicator.title).toUpperCase();
		const lblSize = fitTextSingleLine(ctx, lbl, sqW - 18, 16, 11, "800", SANS_FONT);
		ctx.font = `800 ${lblSize}px ${SANS_FONT}`;
		ctx.fillText(lbl, sx + sqW / 2, sy + sqH - (isTall ? 26 : 21));
	});

	cursorY += sqH + (isTall ? 24 : 16);

	// SECTION 3: ONE-LINE HOOK
	const hookText = buildVerdictHookLine(detail);
	const hookH = isTall ? 116 : 92;
	drawPosterRect(ctx, stageX, cursorY, stageW, hookH, COLORS.paper, COLORS.ink, 5, 4);

	ctx.fillStyle = COLORS.ink;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const singleHookSize = fitTextSingleLine(ctx, hookText, stageW - 44, isTall ? 34 : 28, 22, "800", SANS_FONT);
	ctx.font = `800 ${singleHookSize}px ${SANS_FONT}`;
	if (ctx.measureText(hookText).width <= stageW - 44) {
		ctx.fillText(hookText, stageX + stageW / 2, cursorY + hookH / 2);
	} else {
		ctx.font = `800 ${isTall ? 28 : 24}px ${SANS_FONT}`;
		const lines = wrapTextLines(ctx, hookText, stageW - 44, 2);
		const lineSpacing = isTall ? 34 : 28;
		const startY = cursorY + hookH / 2 - ((lines.length - 1) * lineSpacing) / 2;
		lines.forEach((line, li) => {
			ctx.fillText(line, stageX + stageW / 2, startY + li * lineSpacing);
		});
	}

	cursorY += hookH + (isTall ? 26 : 16);

	// SECTION 4: 3 LARGE NUMBERS WITH ICONS AND NO PARAGRAPHS
	const tiles = pickHighlightTiles(detail);
	const tileGap = 16;
	const tileW = (stageW - tileGap * 2) / 3;
	const tileH = isTall ? 320 : 228;

	tiles.forEach((tile, idx) => {
		const tx = stageX + idx * (tileW + tileGap);
		const ty = cursorY;
		drawPosterRect(ctx, tx, ty, tileW, tileH, COLORS.white, COLORS.ink, 5, 4);

		// Top ribbon
		const ribbonH = isTall ? 46 : 38;
		const ribbonColor =
			tile.isUnavailable
				? COLORS.gr
				: tile.featuredSide === "blue"
					? COLORS.blue
					: COLORS.red;
		ctx.fillStyle = ribbonColor;
		ctx.fillRect(tx, ty, tileW, ribbonH);
		ctx.fillStyle = COLORS.white;
		ctx.font = `800 ${isTall ? 20 : 17}px ${SANS_FONT}`;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		const ribbonText = tile.isUnavailable
			? "— SIN DATO"
			: `${tile.featuredSide === "blue" ? "◆" : "▲"} ${tile.featuredMandate?.shortName.toUpperCase() ?? ""}`;
		ctx.fillText(ribbonText, tx + tileW / 2, ty + ribbonH / 2);

		// Icon
		const iconSize = isTall ? 72 : 52;
		const iconCy = ty + ribbonH + (isTall ? 58 : 40);
		drawIndicatorIcon(ctx, tile.round.indicator.id, tx + tileW / 2, iconCy, iconSize);

		// Indicator title
		ctx.fillStyle = COLORS.gr;
		ctx.font = `800 ${isTall ? 22 : 18}px ${SANS_FONT}`;
		ctx.fillText(
			shortIndicatorLabel(tile.round.indicator.id, tile.round.indicator.title).toUpperCase(),
			tx + tileW / 2,
			ty + ribbonH + (isTall ? 124 : 88),
		);

		// Large number (NO paragraph)
		ctx.fillStyle = tile.isUnavailable ? COLORS.gr : COLORS.ink;
		const numFont = fitTextSingleLine(
			ctx,
			tile.metricText,
			tileW - 24,
			tile.isUnavailable ? 26 : isTall ? 52 : 42,
			18,
			"900",
			DISPLAY_FONT,
		);
		ctx.font = `900 ${numFont}px ${DISPLAY_FONT}`;
		ctx.fillText(tile.metricText, tx + tileW / 2, ty + tileH - (isTall ? 68 : 44));
	});

	cursorY += tileH + (isTall ? 28 : 16);

	// SECTION 5 & 6: CUTOFF DATE & SOURCES STRIP + SITE URL + CTA FOOTER
	const remainingH = height - pad - cursorY;
	const ctaH = isTall ? 118 : 88;
	const sourcesH = Math.max(70, remainingH - ctaH - (isTall ? 16 : 10));
	const sources = collectSourcesSummary(detail.rounds);
	const cleanSiteUrl = SITE_CONFIG.siteUrl.replace(/^https?:\/\//, "");

	// Sources strip
	drawPosterRect(ctx, stageX, cursorY, stageW, sourcesH, COLORS.cream, COLORS.ink, 0, 3);
	ctx.fillStyle = COLORS.ink;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const sourceLine = `Datos al ${sources.cutoffLabel} · ${sources.institutions}`;
	const srcSize = fitTextSingleLine(ctx, sourceLine, stageW - 36, isTall ? 26 : 21, 16, "800", SANS_FONT);
	ctx.font = `800 ${srcSize}px ${SANS_FONT}`;
	ctx.fillText(sourceLine, stageX + stageW / 2, cursorY + sourcesH * 0.36);

	ctx.fillStyle = COLORS.gr;
	ctx.font = `700 ${isTall ? 22 : 18}px ${SANS_FONT}`;
	ctx.fillText(cleanSiteUrl, stageX + stageW / 2, cursorY + sourcesH * 0.72);

	// CTA Footer
	const ctaY = height - pad - ctaH;
	ctx.fillStyle = COLORS.ink;
	ctx.fillRect(pad, ctaY, cardW, ctaH);
	ctx.fillStyle = COLORS.paper;
	const ctaText = "¿Tú a quién le das la ronda? Arma tu duelo";
	const ctaSize = fitTextSingleLine(ctx, ctaText, cardW - 48, isTall ? 34 : 28, 20, "800", DISPLAY_FONT);
	ctx.font = `800 ${ctaSize}px ${DISPLAY_FONT}`;
	ctx.fillText(ctaText, pad + cardW / 2, ctaY + ctaH / 2);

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
