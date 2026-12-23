import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_CONFIG } from "../config/site";
import { getChampionAvatarSrc, getMandateBySlug, type MandateSlug, type MandateSummary } from "../data/mandates";
import {
	evaluateCanonicalDuel,
	formatCutoffDate,
	getDuelLatestCutoffIso,
	type IndicatorId,
	type RoundOutcome,
} from "../data/duel";

interface SharpCompositeInput {
	input: Buffer;
	left: number;
	top: number;
}

interface SharpPipeline {
	resize(width: number, height: number, options?: { fit?: "contain" | "cover"; background?: { r: number; g: number; b: number; alpha: number } }): SharpPipeline;
	composite(images: SharpCompositeInput[]): SharpPipeline;
	png(options?: { compressionLevel?: number }): SharpPipeline;
	toBuffer(): Promise<Buffer>;
}

type SharpFactory = (input: Buffer) => SharpPipeline;

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const AVATAR_BOX_W = 240;
const AVATAR_BOX_H = 232;

const COLORS = {
	paper: "#ffd23f",
	paperDot: "#e9b800",
	cream: "#fff6d6",
	ink: "#0a2a6b",
	red: "#e4262c",
	blue: "#1f4fd8",
	tie: "#364360",
	gr: "#4b5875",
	white: "#ffffff",
	blueSoft: "#8eb0ff",
	redSoft: "#ff9396",
};

const DISPLAY_FONT = "Arial Black, Impact, Liberation Sans, sans-serif";
const SANS_FONT = "Arial, Helvetica, Liberation Sans, sans-serif";

let sharpLoader: Promise<SharpFactory> | null = null;
const avatarBufferCache = new Map<string, Promise<Buffer | null>>();

async function getSharp(): Promise<SharpFactory> {
	if (!sharpLoader) {
		sharpLoader = (async () => {
			try {
				const specifier = "sharp";
				const mod = (await import(/* @vite-ignore */ specifier)) as { default?: SharpFactory };
				if (typeof mod.default === "function") return mod.default;
			} catch {
				// Fall through to createRequire resolution via Astro's Sharp asset service
			}

			try {
				const localReq = createRequire(import.meta.url);
				return localReq("sharp") as SharpFactory;
			} catch {
				const astroSharpEntry = import.meta.resolve("astro/assets/services/sharp");
				const astroReq = createRequire(astroSharpEntry);
				return astroReq("sharp") as SharpFactory;
			}
		})();
	}
	return sharpLoader;
}

function resolvePublicAssetPath(publicPath: string): string {
	const rel = publicPath.replace(/^\/+/, "");
	const cwdCandidate = path.join(process.cwd(), "public", rel);
	if (cwdCandidate) return cwdCandidate;
	const fileDir = path.dirname(fileURLToPath(import.meta.url));
	return path.resolve(fileDir, "../../public", rel);
}

async function getResizedAvatarBuffer(
	mandate: MandateSummary,
	width = AVATAR_BOX_W,
	height = AVATAR_BOX_H,
): Promise<Buffer | null> {
	const avatarSrc = getChampionAvatarSrc(mandate);
	const cacheKey = `${avatarSrc}:${width}x${height}`;
	const cached = avatarBufferCache.get(cacheKey);
	if (cached) return cached;

	const task = (async () => {
		try {
			const sharp = await getSharp();
			let raw: Buffer;
			try {
				raw = await readFile(resolvePublicAssetPath(avatarSrc));
			} catch {
				const fileDir = path.dirname(fileURLToPath(import.meta.url));
				raw = await readFile(path.resolve(fileDir, "../../public", avatarSrc.replace(/^\/+/, "")));
			}
			return await sharp(raw)
				.resize(width, height, {
					fit: "contain",
					background: { r: 0, g: 0, b: 0, alpha: 0 },
				})
				.png({ compressionLevel: 6 })
				.toBuffer();
		} catch (err) {
			console.warn(`[ogImage] Could not load avatar ${avatarSrc}:`, err);
			return null;
		}
	})();

	avatarBufferCache.set(cacheKey, task);
	return task;
}

function escapeXml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");
}

function truncateText(text: string, maxLen: number): string {
	if (text.length <= maxLen) return text;
	return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

function shortRoundLabel(id: IndicatorId, fallbackTitle: string): string {
	const map: Partial<Record<IndicatorId, string>> = {
		inflacion: "INFLAC.",
		desempleo: "DESEMP.",
		seguridad: "SEGUR.",
		pib: "PIB",
		dolar: "DÓLAR",
		deuda: "DEUDA",
		salario_minimo: "MÍNIMO",
		tasa_politica: "TASA",
		gasolina: "GASOL.",
		pobreza: "POBREZA",
		ied: "IED",
		educacion: "PISA",
		agro: "AGRO",
		turismo: "TURISMO",
	};
	return map[id] ?? fallbackTitle.toUpperCase();
}

function buildShapeSvg(kind: "diamond" | "triangle" | "equals" | "dash", cx: number, cy: number, size: number, fill: string): string {
	const r = size / 2;
	if (kind === "diamond") {
		const pts = `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
		return `<polygon points="${pts}" fill="${fill}" />`;
	}
	if (kind === "triangle") {
		const pts = `${cx},${cy - r} ${cx + r},${cy + r * 0.85} ${cx - r},${cy + r * 0.85}`;
		return `<polygon points="${pts}" fill="${fill}" />`;
	}
	if (kind === "equals") {
		return [
			`<rect x="${cx - r}" y="${cy - r * 0.55}" width="${size}" height="4" fill="${fill}" />`,
			`<rect x="${cx - r}" y="${cy + r * 0.15}" width="${size}" height="4" fill="${fill}" />`,
		].join("");
	}
	return `<rect x="${cx - r}" y="${cy - 2}" width="${size}" height="4" fill="${fill}" />`;
}

function buildRoundSquareSvg(round: RoundOutcome, _idx: number, x: number, y: number, w: number, h: number): string {
	let bg = COLORS.tie;
	let shape: "diamond" | "triangle" | "equals" | "dash" = "equals";
	let statusText = "EMPATE";

	if (!round.comparable) {
		bg = COLORS.gr;
		shape = "dash";
		statusText = "SIN DATO";
	} else if (round.winner === "blue") {
		bg = COLORS.blue;
		shape = "diamond";
		statusText = "AZUL";
	} else if (round.winner === "red") {
		bg = COLORS.red;
		shape = "triangle";
		statusText = "ROJO";
	}

	const cx = x + w / 2;
	const indLabel = escapeXml(truncateText(shortRoundLabel(round.indicator.id, round.indicator.title), 8));

	const upperSvg = !round.comparable
		? [
				buildShapeSvg(shape, cx, y + 16, 14, COLORS.white),
				`<text x="${cx}" y="${y + 37}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="800" fill="${COLORS.white}">SIN DATO</text>`,
				`<text x="${cx}" y="${y + 52}" text-anchor="middle" font-family="${SANS_FONT}" font-size="8.5" font-weight="800" fill="${COLORS.white}">COMPARABLE</text>`,
			].join("")
		: [
				buildShapeSvg(shape, cx, y + 22, 16, COLORS.white),
				`<text x="${cx}" y="${y + 49}" text-anchor="middle" font-family="${SANS_FONT}" font-size="11" font-weight="800" fill="${COLORS.white}">${escapeXml(statusText)}</text>`,
			].join("");

	return [
		`<rect x="${x + 3}" y="${y + 3}" width="${w}" height="${h}" fill="${COLORS.ink}" />`,
		`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}" stroke="${COLORS.ink}" stroke-width="3" />`,
		upperSvg,
		`<rect x="${x + 4}" y="${y + h - 28}" width="${w - 8}" height="23" fill="${COLORS.cream}" />`,
		`<text x="${cx}" y="${y + h - 12}" text-anchor="middle" font-family="${SANS_FONT}" font-size="10" font-weight="800" fill="${COLORS.ink}">${indLabel}</text>`,
	].join("");
}

function buildDuelHookText(
	blue: MandateSummary,
	red: MandateSummary,
	tally: { blue: number; red: number; winner: "blue" | "red" | "tie"; comparableRounds: number },
	rounds: RoundOutcome[],
): string {
	if (tally.winner === "tie") {
		if (tally.comparableRounds === 0) {
			return `${blue.shortName} vs ${red.shortName}: sin rondas comparables en este corte`;
		}
		return `${blue.shortName} y ${red.shortName} empataron ${tally.blue} a ${tally.red} (${tally.comparableRounds} rondas comparables)`;
	}
	const winner = tally.winner === "blue" ? blue : red;
	const loser = tally.winner === "blue" ? red : blue;
	const winPts = tally.winner === "blue" ? tally.blue : tally.red;
	const losePts = tally.winner === "blue" ? tally.red : tally.blue;
	const wonNames = rounds
		.filter((r) => r.comparable && r.winner === tally.winner)
		.map((r) => r.indicator.title.toLowerCase())
		.slice(0, 3);
	const topics =
		wonNames.length === 0
			? ""
			: wonNames.length === 1
				? ` en ${wonNames[0]}`
				: ` en ${wonNames.slice(0, -1).join(", ")} y ${wonNames[wonNames.length - 1]}`;
	return `${winner.shortName} le ganó ${winPts} a ${losePts} a ${loser.shortName}${topics}`;
}

export async function renderDuelOgImage(blueSlug: MandateSlug, redSlug: MandateSlug): Promise<Buffer> {
	const blue = getMandateBySlug(blueSlug);
	const red = getMandateBySlug(redSlug);
	if (!blue || !red) {
		return renderDefaultOgImage();
	}

	const { rounds, tally, isProvisional } = evaluateCanonicalDuel(blue.slug, red.slug);
	const cutoffLabel = formatCutoffDate(getDuelLatestCutoffIso(rounds, SITE_CONFIG.dataCutoffIso));
	const cleanSiteUrl = SITE_CONFIG.siteUrl.replace(/^https?:\/\//, "");

	const headlineLabel =
		tally.winner === "tie"
			? tally.comparableRounds === 0
				? "SIN RONDAS COMPARABLES"
				: "EMPATE EN EL MARCADOR"
			: `GANA ${(tally.winner === "blue" ? blue.shortName : red.shortName).toUpperCase()}`;

	const hookText = truncateText(buildDuelHookText(blue, red, tally, rounds), 64);
	const hookFontSize = hookText.length > 50 ? 14 : hookText.length > 40 ? 16 : 18;

	const sqWidth = 72;
	const sqGap = 8;
	const totalSqWidth = 6 * sqWidth + 5 * sqGap; // 472
	const sqStartX = Math.round((OG_WIDTH - totalSqWidth) / 2); // 364
	const roundSquaresSvg = rounds
		.map((r, idx) => buildRoundSquareSvg(r, idx, sqStartX + idx * (sqWidth + sqGap), 308, sqWidth, 92))
		.join("");

	const provisionalChipSvg = isProvisional
		? [
				`<rect x="654" y="34" width="286" height="36" fill="${COLORS.paper}" stroke="${COLORS.white}" stroke-width="2" />`,
				`<text x="797" y="57" text-anchor="middle" font-family="${SANS_FONT}" font-size="14" font-weight="800" fill="${COLORS.ink}">RESULTADO PROVISIONAL</text>`,
			].join("")
		: "";

	const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <!-- Poster Background -->
  <rect x="0" y="0" width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${COLORS.paper}" />
  <rect x="28" y="28" width="1152" height="582" fill="${COLORS.ink}" />
  <rect x="20" y="20" width="1152" height="582" fill="${COLORS.cream}" stroke="${COLORS.ink}" stroke-width="5" />

  <!-- Top Masthead -->
  <rect x="20" y="20" width="1152" height="64" fill="${COLORS.ink}" />
  <text x="48" y="61" font-family="${DISPLAY_FONT}" font-size="28" font-weight="900" fill="${COLORS.paper}">DUELO PRESIDENCIAL</text>
  ${provisionalChipSvg}
  <text x="1144" y="58" text-anchor="end" font-family="${SANS_FONT}" font-size="17" font-weight="800" fill="${COLORS.cream}">DATOS AL ${escapeXml(cutoffLabel.toUpperCase())}</text>

  <!-- Left Contender Panel (BLUE) -->
  <rect x="38" y="100" width="308" height="426" fill="${COLORS.white}" stroke="${COLORS.ink}" stroke-width="4" />
  <rect x="38" y="100" width="308" height="36" fill="${COLORS.blue}" stroke="${COLORS.ink}" stroke-width="4" />
  ${buildShapeSvg("diamond", 62, 118, 14, COLORS.white)}
  <text x="80" y="124" font-family="${SANS_FONT}" font-size="17" font-weight="800" fill="${COLORS.white}">ESQUINA AZUL</text>

  <!-- Left Nameplate -->
  <rect x="52" y="388" width="280" height="122" fill="${COLORS.cream}" stroke="${COLORS.ink}" stroke-width="3" />
  <text x="192" y="432" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="${blue.shortName.length > 11 ? 23 : 28}" font-weight="900" fill="${COLORS.ink}">${escapeXml(truncateText(blue.shortName.toUpperCase(), 16))}</text>
  <text x="192" y="464" text-anchor="middle" font-family="${SANS_FONT}" font-size="18" font-weight="700" fill="${COLORS.gr}">${escapeXml(blue.period)}</text>
  <text x="192" y="492" text-anchor="middle" font-family="${SANS_FONT}" font-size="15" font-weight="800" fill="${COLORS.blue}">${escapeXml(truncateText(blue.party, 26))}</text>

  <!-- Right Contender Panel (RED) -->
  <rect x="854" y="100" width="308" height="426" fill="${COLORS.white}" stroke="${COLORS.ink}" stroke-width="4" />
  <rect x="854" y="100" width="308" height="36" fill="${COLORS.red}" stroke="${COLORS.ink}" stroke-width="4" />
  ${buildShapeSvg("triangle", 878, 118, 14, COLORS.white)}
  <text x="896" y="124" font-family="${SANS_FONT}" font-size="17" font-weight="800" fill="${COLORS.white}">ESQUINA ROJA</text>

  <!-- Right Nameplate -->
  <rect x="868" y="388" width="280" height="122" fill="${COLORS.cream}" stroke="${COLORS.ink}" stroke-width="3" />
  <text x="1008" y="432" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="${red.shortName.length > 11 ? 23 : 28}" font-weight="900" fill="${COLORS.ink}">${escapeXml(truncateText(red.shortName.toUpperCase(), 16))}</text>
  <text x="1008" y="464" text-anchor="middle" font-family="${SANS_FONT}" font-size="18" font-weight="700" fill="${COLORS.gr}">${escapeXml(red.period)}</text>
  <text x="1008" y="492" text-anchor="middle" font-family="${SANS_FONT}" font-size="15" font-weight="800" fill="${COLORS.red}">${escapeXml(truncateText(red.party, 26))}</text>

  <!-- Center Scoreboard -->
  <rect x="370" y="106" width="472" height="178" fill="${COLORS.red}" />
  <rect x="364" y="100" width="472" height="178" fill="${COLORS.ink}" stroke="${COLORS.ink}" stroke-width="4" />
  <text x="600" y="136" text-anchor="middle" font-family="${SANS_FONT}" font-size="19" font-weight="800" fill="${COLORS.paper}">${escapeXml(headlineLabel)}</text>

  <text x="454" y="218" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="78" font-weight="900" fill="${COLORS.blueSoft}">${tally.blue}</text>
  <text x="600" y="214" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="60" font-weight="900" fill="${COLORS.paper}">—</text>
  <text x="746" y="218" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="78" font-weight="900" fill="${COLORS.redSoft}">${tally.red}</text>

  <text x="600" y="260" text-anchor="middle" font-family="${SANS_FONT}" font-size="16" font-weight="700" fill="${COLORS.cream}">${tally.comparableRounds} DE 6 RONDAS CON CORTE OFICIAL COMPARABLE</text>

  <!-- 6 Colorblind-safe Round Squares -->
  ${roundSquaresSvg}

  <!-- Hook Line Box -->
  <rect x="364" y="420" width="472" height="90" fill="${COLORS.paper}" stroke="${COLORS.ink}" stroke-width="4" />
  <text x="600" y="456" text-anchor="middle" font-family="${SANS_FONT}" font-size="${hookFontSize}" font-weight="800" fill="${COLORS.ink}">${escapeXml(hookText)}</text>
  <text x="600" y="488" text-anchor="middle" font-family="${SANS_FONT}" font-size="15" font-weight="700" fill="${COLORS.ink}">¿Tú a quién le das la ronda? Arma tu duelo</text>

  <!-- Footer Strip -->
  <rect x="20" y="542" width="1152" height="60" fill="${COLORS.ink}" />
  <text x="48" y="578" font-family="${SANS_FONT}" font-size="18" font-weight="700" fill="${COLORS.cream}">Datos al ${escapeXml(cutoffLabel)} · DANE · Banco de la República · MinHacienda</text>
  <text x="1144" y="578" text-anchor="end" font-family="${DISPLAY_FONT}" font-size="20" font-weight="900" fill="${COLORS.paper}">${escapeXml(cleanSiteUrl)}</text>
</svg>`;

	const sharp = await getSharp();
	const [blueAvatarBuf, redAvatarBuf] = await Promise.all([
		getResizedAvatarBuffer(blue),
		getResizedAvatarBuffer(red),
	]);

	const composites: SharpCompositeInput[] = [];
	if (blueAvatarBuf) {
		composites.push({ input: blueAvatarBuf, left: 72, top: 148 });
	}
	if (redAvatarBuf) {
		composites.push({ input: redAvatarBuf, left: 888, top: 148 });
	}

	let pipeline = sharp(Buffer.from(svg));
	if (composites.length > 0) {
		pipeline = pipeline.composite(composites);
	}
	return await pipeline.png({ compressionLevel: 6 }).toBuffer();
}

export async function renderDefaultOgImage(): Promise<Buffer> {
	const cutoffLabel = formatCutoffDate(SITE_CONFIG.dataCutoffIso);
	const cleanSiteUrl = SITE_CONFIG.siteUrl.replace(/^https?:\/\//, "");
	const leftMandate = getMandateBySlug("petro-2022");
	const rightMandate = getMandateBySlug("espriella-2026");

	const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <rect x="0" y="0" width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${COLORS.paper}" />
  <rect x="28" y="28" width="1152" height="582" fill="${COLORS.ink}" />
  <rect x="20" y="20" width="1152" height="582" fill="${COLORS.cream}" stroke="${COLORS.ink}" stroke-width="5" />

  <rect x="20" y="20" width="1152" height="66" fill="${COLORS.ink}" />
  <text x="48" y="62" font-family="${DISPLAY_FONT}" font-size="30" font-weight="900" fill="${COLORS.paper}">DUELO PRESIDENCIAL</text>
  <text x="1144" y="59" text-anchor="end" font-family="${SANS_FONT}" font-size="18" font-weight="800" fill="${COLORS.cream}">COLOMBIA 1982 – PRESENTE</text>

  <!-- Center Poster Block -->
  <rect x="316" y="128" width="580" height="372" fill="${COLORS.red}" />
  <rect x="308" y="120" width="580" height="372" fill="${COLORS.paper}" stroke="${COLORS.ink}" stroke-width="5" />

  <rect x="336" y="148" width="524" height="44" fill="${COLORS.ink}" />
  <text x="598" y="177" text-anchor="middle" font-family="${SANS_FONT}" font-size="20" font-weight="800" fill="${COLORS.paper}">12 MANDATOS · 14 INDICADORES OFICIALES</text>

  <text x="598" y="264" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="44" font-weight="900" fill="${COLORS.ink}">¿A QUIÉN LE RINDIÓ</text>
  <text x="598" y="320" text-anchor="middle" font-family="${DISPLAY_FONT}" font-size="44" font-weight="900" fill="${COLORS.red}">MÁS TU PLATA?</text>

  <line x1="350" y1="350" x2="846" y2="350" stroke="${COLORS.ink}" stroke-width="3" />
  <text x="598" y="388" text-anchor="middle" font-family="${SANS_FONT}" font-size="22" font-weight="800" fill="${COLORS.ink}">Inflación, desempleo, dólar, seguridad, PIB y bolsillo</text>
  <text x="598" y="422" text-anchor="middle" font-family="${SANS_FONT}" font-size="19" font-weight="700" fill="${COLORS.gr}">Compara dos gobiernos cara a cara en 6 rondas</text>

  <rect x="418" y="440" width="360" height="38" fill="${COLORS.ink}" />
  <text x="598" y="465" text-anchor="middle" font-family="${SANS_FONT}" font-size="18" font-weight="800" fill="${COLORS.paper}">ARMA TU DUELO Y MI VEREDICTO</text>

  <!-- Footer -->
  <rect x="20" y="542" width="1152" height="60" fill="${COLORS.ink}" />
  <text x="48" y="578" font-family="${SANS_FONT}" font-size="18" font-weight="700" fill="${COLORS.cream}">Datos al ${escapeXml(cutoffLabel)} · DANE · Banco de la República · MinHacienda</text>
  <text x="1144" y="578" text-anchor="end" font-family="${DISPLAY_FONT}" font-size="20" font-weight="900" fill="${COLORS.paper}">${escapeXml(cleanSiteUrl)}</text>
</svg>`;

	const sharp = await getSharp();
	const composites: SharpCompositeInput[] = [];
	if (leftMandate) {
		const buf = await getResizedAvatarBuffer(leftMandate, 260, 320);
		if (buf) composites.push({ input: buf, left: 32, top: 200 });
	}
	if (rightMandate) {
		const buf = await getResizedAvatarBuffer(rightMandate, 260, 320);
		if (buf) composites.push({ input: buf, left: 908, top: 200 });
	}

	let pipeline = sharp(Buffer.from(svg));
	if (composites.length > 0) {
		pipeline = pipeline.composite(composites);
	}
	return await pipeline.png({ compressionLevel: 6 }).toBuffer();
}
