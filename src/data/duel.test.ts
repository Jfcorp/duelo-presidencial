import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { SITE_CONFIG } from "../config/site.ts";
import { MANDATES, getWinnerAvatarSrc, type MandateSlug } from "./mandates.ts";
import {
	IS_DEMO_DATA,
	INDICATORS,
	DEFAULT_INDICATOR_IDS,
	CANONICAL_DUEL_OPTIONS,
	OFFICIAL_RESULTS,
	resolveIndicators,
	getMandateRecord,
	evaluateRound,
	evaluateDuel,
	evaluateDuelWithMeta,
	evaluateCanonicalDuel,
	getDatasetLatestCutoffIso,
	getDuelLatestCutoffIso,
	getEraNormalizedScore,
	resolveComparableIndicators,
	tallyDuel,
	formatCutoffDate,
	formatPointsLabel,
	formatPlainDelta,
	getDataStatusMeta,
	buildDuelUrl,
	buildRoundComparisonLine,
	getIndicatorById,
	type DataStatus,
	type IndicatorId,
	type WindowMode,
} from "./duel.ts";

function countWords(text: string): number {
	return text.trim().split(/\s+/).filter(Boolean).length;
}

describe("official dataset integrity", () => {
	it("disables demo data flag and defines 14 indicators with 6 defaults", () => {
		assert.equal(IS_DEMO_DATA, false);
		assert.equal(INDICATORS.length, 14);
		assert.equal(DEFAULT_INDICATOR_IDS.length, 6);
	});

	it("provides traceable records for all 12 mandates and 14 indicators", () => {
		assert.equal(MANDATES.length, 12);
		const validStatuses = new Set<DataStatus>([
			"verified",
			"provisional",
			"methodology-break",
			"unavailable",
		]);

		for (const mandate of MANDATES) {
			const table = OFFICIAL_RESULTS[mandate.slug];
			assert.ok(table, `Missing mandate table for ${mandate.slug}`);
			for (const ind of INDICATORS) {
				const rec = table[ind.id];
				assert.ok(rec, `Missing indicator ${ind.id} for ${mandate.slug}`);
				assert.ok(validStatuses.has(rec.status), `Invalid status ${rec.status}`);
				assert.ok(rec.institution.trim().length > 0);
				assert.ok(rec.seriesName.trim().length > 0);
				assert.match(rec.sourceUrl, /^https:\/\//);
				assert.match(rec.cutoffDate, /^\d{4}-\d{2}-\d{2}$/);
				assert.ok(rec.explanation.trim().length > 0);
				assert.ok(rec.shortReason.trim().length > 0);
				if (rec.status === "unavailable") {
					assert.equal(rec.value, null);
				} else {
					assert.equal(typeof rec.value, "number");
					assert.ok(Number.isFinite(rec.value));
				}
			}
		}
	});

	it("separates unemployment methodology between full and equal-window modes", () => {
		const espriellaFull = getMandateRecord("espriella-2026", "desempleo", "full");
		assert.equal(espriellaFull.status, "unavailable");
		assert.equal(espriellaFull.value, null);
		assert.match(espriellaFull.methodologyNote ?? "", /promedio anual/i);

		const espriellaEqual = getMandateRecord("espriella-2026", "desempleo", "equal-window");
		assert.equal(espriellaEqual.status, "provisional");
		assert.equal(espriellaEqual.value, -1.0);
		assert.equal(espriellaEqual.cutoffBasis, "aug-to-latest");

		for (const slug of ["betancur-1982", "barco-1986", "gaviria-1990", "samper-1994", "pastrana-1998", "uribe-2002"] as MandateSlug[]) {
			assert.equal(getMandateRecord(slug, "desempleo", "full").status, "methodology-break");
		}
		assert.equal(getMandateRecord("petro-2022", "desempleo", "full").status, "verified");
	});

	it("tags inflation cutoff basis transparently across all mandates", () => {
		const augToAugSlugs: MandateSlug[] = [
			"betancur-1982",
			"barco-1986",
			"gaviria-1990",
			"samper-1994",
			"pastrana-1998",
			"uribe-2002",
			"uribe-2006",
			"santos-2010",
			"santos-2014",
			"duque-2018",
			"petro-2022",
		];
		for (const slug of augToAugSlugs) {
			const rec = OFFICIAL_RESULTS[slug].inflacion;
			assert.equal(rec.status, "verified");
			assert.equal(rec.cutoffBasis, "aug-to-aug");
		}

		const espriella = OFFICIAL_RESULTS["espriella-2026"].inflacion;
		assert.equal(espriella.status, "provisional");
		assert.equal(espriella.cutoffBasis, "aug-to-latest");
	});

	it("maintains arithmetic consistency between startValue, endValue, and value across OFFICIAL_RESULTS and earlyWindow", () => {
		const betancurMinWage = OFFICIAL_RESULTS["betancur-1982"].salario_minimo;
		assert.equal(betancurMinWage.startValue, 5.97);
		assert.equal(betancurMinWage.endValue, 3.05);
		assert.equal(betancurMinWage.value, -2.92);

		for (const mandate of MANDATES) {
			for (const ind of INDICATORS) {
				const rec = OFFICIAL_RESULTS[mandate.slug][ind.id];
				for (const [sliceName, slice] of [
					["full", rec],
					["earlyWindow", rec.earlyWindow],
				] as const) {
					if (!slice || slice.status === "unavailable") continue;
					assert.equal(typeof slice.startValue, "number", `Missing startValue for ${mandate.slug}.${ind.id} (${sliceName})`);
					assert.equal(typeof slice.endValue, "number", `Missing endValue for ${mandate.slug}.${ind.id} (${sliceName})`);
					assert.equal(typeof slice.value, "number", `Missing value for ${mandate.slug}.${ind.id} (${sliceName})`);

					const start = slice.startValue as number;
					const end = slice.endValue as number;
					const actual = slice.value as number;

					if (ind.shortUnit === "%") {
						const expectedPct = ((end - start) / start) * 100;
						assert.ok(
							Math.abs(actual - expectedPct) <= 0.06,
							`Percentage mismatch for ${mandate.slug}.${ind.id} (${sliceName}): got ${actual}, expected ~${expectedPct.toFixed(2)}`,
						);
					} else {
						const expectedDiff = end - start;
						assert.ok(
							Math.abs(actual - expectedDiff) <= 1e-6,
							`Delta mismatch for ${mandate.slug}.${ind.id} (${sliceName}): got ${actual}, expected ${expectedDiff}`,
						);
					}
				}
			}
		}
	});
});

describe("scoring engine", () => {
	it("resolves default 6 indicators when input is omitted or invalid", () => {
		assert.deepEqual(
			resolveIndicators().map((i) => i.id),
			DEFAULT_INDICATOR_IDS,
		);
		assert.deepEqual(
			resolveIndicators(["inflacion", "pib"] as IndicatorId[]).map((i) => i.id),
			DEFAULT_INDICATOR_IDS,
		);
		assert.deepEqual(
			resolveIndicators(["inflacion", "inflacion", "pib", "dolar", "deuda", "agro"] as IndicatorId[]).map((i) => i.id),
			DEFAULT_INDICATOR_IDS,
		);
		const custom: IndicatorId[] = ["salario_minimo", "gasolina", "pobreza", "ied", "agro", "turismo"];
		assert.deepEqual(
			resolveIndicators(custom).map((i) => i.id),
			custom,
		);
	});

	it("evaluates lower-is-better, higher-is-better, ties, and unavailable rounds", () => {
		const inflacion = getIndicatorById("inflacion");
		const pib = getIndicatorById("pib");

		const lowerWins = evaluateRound(
			inflacion,
			OFFICIAL_RESULTS["santos-2010"].inflacion,
			OFFICIAL_RESULTS["duque-2018"].inflacion,
		);
		assert.equal(lowerWins.comparable, true);
		assert.equal(lowerWins.winner, "blue");

		const higherWins = evaluateRound(
			pib,
			OFFICIAL_RESULTS["santos-2014"].pib,
			OFFICIAL_RESULTS["uribe-2002"].pib,
		);
		assert.equal(higherWins.comparable, true);
		assert.equal(higherWins.winner, "red");

		const sameRecordTie = evaluateRound(
			inflacion,
			OFFICIAL_RESULTS["petro-2022"].inflacion,
			OFFICIAL_RESULTS["petro-2022"].inflacion,
		);
		assert.equal(sameRecordTie.comparable, true);
		assert.equal(sameRecordTie.winner, "tie");

		const unavailRound = evaluateRound(
			getIndicatorById("deuda"),
			OFFICIAL_RESULTS["betancur-1982"].deuda,
			OFFICIAL_RESULTS["duque-2018"].deuda,
		);
		assert.equal(unavailRound.comparable, false);
		assert.equal(unavailRound.winner, "tie");
	});

	it("tallies a 6-round duel accurately", () => {
		const rounds = evaluateDuel("santos-2010", "duque-2018");
		assert.equal(rounds.length, 6);
		const tally = tallyDuel(rounds);
		assert.equal(tally.comparableRounds, 6);
		assert.ok(tally.blue + tally.red <= tally.comparableRounds);
		assert.equal(tally.winner, tally.blue > tally.red ? "blue" : tally.red > tally.blue ? "red" : "tie");
	});

	it("scores petro-2022 vs espriella-2026 as 2 — 1 in full mode and marks provisional state", () => {
		const result = evaluateDuelWithMeta("petro-2022", "espriella-2026", undefined, "full");
		assert.equal(result.windowMode, "full");
		assert.equal(result.isProvisional, true);
		assert.equal(result.tally.blue, 2);
		assert.equal(result.tally.red, 1);
		assert.equal(result.tally.comparableRounds, 3);
		assert.equal(result.tally.winner, "blue");

		const byId = new Map(result.rounds.map((r) => [r.indicator.id, r]));
		assert.equal(byId.get("inflacion")?.winner, "blue");
		assert.equal(byId.get("dolar")?.winner, "blue");
		assert.equal(byId.get("pib")?.winner, "red");
		assert.equal(byId.get("desempleo")?.comparable, false);
		assert.equal(byId.get("seguridad")?.comparable, false);
		assert.equal(byId.get("deuda")?.comparable, false);
	});

	it("evaluates equal-window mode strictly from verified earlyWindow slices without fabrication", () => {
		const petroVsEspriellaEqual = evaluateDuel("petro-2022", "espriella-2026", undefined, "equal-window");
		const tally = tallyDuel(petroVsEspriellaEqual);
		const byId = new Map(petroVsEspriellaEqual.map((r) => [r.indicator.id, r]));

		assert.equal(byId.get("inflacion")?.comparable, true);
		assert.equal(byId.get("desempleo")?.comparable, true);
		assert.equal(byId.get("desempleo")?.redRecord.status, "provisional");
		assert.equal(byId.get("dolar")?.comparable, true);
		assert.equal(byId.get("seguridad")?.comparable, false);
		assert.equal(byId.get("pib")?.comparable, false);
		assert.equal(byId.get("deuda")?.comparable, false);
		assert.equal(tally.comparableRounds, 3);

		const unverifiedEarly = getMandateRecord("betancur-1982", "inflacion", "equal-window");
		assert.equal(unverifiedEarly.status, "unavailable");
		assert.equal(unverifiedEarly.value, null);

		const completedMeta = evaluateDuelWithMeta("santos-2010", "duque-2018", undefined, "full");
		assert.equal(completedMeta.isProvisional, false);
	});

	it("auto-fills unavailable default rounds and supports era-normalized comparison for cross-decade duels", () => {
		const rawBetancurDuque = evaluateDuelWithMeta("betancur-1982", "duque-2018", undefined, "full");
		assert.equal(rawBetancurDuque.tally.comparableRounds, 4);

		const filled = resolveComparableIndicators("betancur-1982", "duque-2018", undefined, "full");
		assert.equal(filled.autoFilledCount, 1);
		assert.ok(filled.indicators.some((i) => i.id === "salario_minimo"));

		const filledBetancurDuque = evaluateDuelWithMeta("betancur-1982", "duque-2018", undefined, "full", {
			autoFillComparable: true,
			comparisonMode: "era-normalized",
		});
		assert.equal(filledBetancurDuque.autoFilledCount, 1);
		assert.equal(filledBetancurDuque.tally.comparableRounds, 5);
		assert.equal(filledBetancurDuque.comparisonMode, "era-normalized");

		const inflacionScoreBetancur = getEraNormalizedScore(
			getIndicatorById("inflacion"),
			OFFICIAL_RESULTS["betancur-1982"].inflacion,
		);
		const inflacionScoreDuque = getEraNormalizedScore(
			getIndicatorById("inflacion"),
			OFFICIAL_RESULTS["duque-2018"].inflacion,
		);
		assert.ok(inflacionScoreBetancur !== null && inflacionScoreBetancur < -30);
		assert.ok(inflacionScoreDuque !== null && inflacionScoreDuque > 200);
	});

	it("evaluates canonical duels identically across SSR, OG, and client defaults with autoFillComparable enabled", () => {
		assert.deepEqual(CANONICAL_DUEL_OPTIONS, {
			autoFillComparable: true,
			comparisonMode: "raw",
		});

		const betancurVsDuque = evaluateCanonicalDuel("betancur-1982", "duque-2018");
		const clientEquivalent = evaluateDuelWithMeta(
			"betancur-1982",
			"duque-2018",
			undefined,
			"full",
			CANONICAL_DUEL_OPTIONS,
		);
		assert.deepEqual(betancurVsDuque, clientEquivalent);
		assert.equal(betancurVsDuque.tally.comparableRounds, 5);
		assert.equal(betancurVsDuque.autoFilledCount, 1);

		const petroVsEspriella = evaluateCanonicalDuel("petro-2022", "espriella-2026");
		assert.equal(petroVsEspriella.isProvisional, true);
		assert.ok(petroVsEspriella.tally.comparableRounds >= 4);
		assert.ok(petroVsEspriella.autoFilledCount >= 1);
	});

	it("keeps SITE_CONFIG cutoff synchronized with the dataset and resolves per-duel cutoff dates", () => {
		const latestDatasetIso = getDatasetLatestCutoffIso();
		assert.equal(latestDatasetIso, "2026-12-18");
		assert.equal(SITE_CONFIG.dataCutoffIso, latestDatasetIso);

		const petroVsEspriella = evaluateCanonicalDuel("petro-2022", "espriella-2026");
		assert.equal(getDuelLatestCutoffIso(petroVsEspriella.rounds), "2026-12-18");

		assert.equal(getDuelLatestCutoffIso([], SITE_CONFIG.dataCutoffIso), SITE_CONFIG.dataCutoffIso);
	});

	it("assigns existing /wins-avatars assets to all mandates", () => {
		for (const mandate of MANDATES) {
			const winAvatarSrc = getWinnerAvatarSrc(mandate);
			assert.ok(
				winAvatarSrc.startsWith("/wins-avatars/"),
				`Mandate ${mandate.slug} should resolve a /wins-avatars/ asset, got ${winAvatarSrc}`,
			);
			const diskPath = path.resolve(process.cwd(), "public", winAvatarSrc.replace(/^\/+/, ""));
			assert.ok(
				existsSync(diskPath),
				`Missing winAvatarSrc file on disk for ${mandate.slug}: ${diskPath}`,
			);
		}
	});
});

describe("formatting, labels, URLs, and summary copy", () => {
	it("formats Spanish cutoff dates and preserves invalid inputs", () => {
		assert.equal(formatCutoffDate("2026-08-31"), "31 ago 2026");
		assert.equal(formatCutoffDate("2026-01-05"), "5 ene 2026");
		assert.equal(formatCutoffDate("2022-12-31"), "31 dic 2022");
		assert.equal(formatCutoffDate("not-a-date"), "not-a-date");
	});

	it("formats singular and plural point labels", () => {
		assert.equal(formatPointsLabel(0), "0 PTS");
		assert.equal(formatPointsLabel(1), "1 PT");
		assert.equal(formatPointsLabel(2), "2 PTS");
		assert.equal(formatPointsLabel(3), "3 PTS");
	});

	it("formats plain-language deltas including singular 1 pt and unavailable states", () => {
		const inflacion = getIndicatorById("inflacion");
		const desempleo = getIndicatorById("desempleo");
		const agro = getIndicatorById("agro");
		const dolar = getIndicatorById("dolar");

		assert.equal(formatPlainDelta(null, inflacion, "unavailable"), "Sin dato oficial");
		assert.equal(formatPlainDelta(1.5, inflacion, "unavailable"), "Sin dato oficial");
		assert.equal(formatPlainDelta(0, inflacion, "verified"), "Sin cambio");
		assert.equal(formatPlainDelta(-1.0, desempleo, "verified"), "Bajó 1 pt");
		assert.equal(formatPlainDelta(1.0, agro, "verified"), "Subió 1 pt");
		assert.equal(formatPlainDelta(-2.5, inflacion, "verified"), "Bajó 2,5 pts");
		assert.equal(formatPlainDelta(48.3, dolar, "verified"), "Subió 48,3%");
	});

	it("maps every DataStatus to its deterministic UI label", () => {
		assert.deepEqual(getDataStatusMeta("verified"), {
			status: "verified",
			label: "Definitivo",
			shortLabel: "Definitivo",
		});
		assert.deepEqual(getDataStatusMeta("provisional"), {
			status: "provisional",
			label: "Provisional",
			shortLabel: "Provisional",
		});
		assert.deepEqual(getDataStatusMeta("methodology-break"), {
			status: "methodology-break",
			label: "Empalmado",
			shortLabel: "Empalmado",
		});
		assert.deepEqual(getDataStatusMeta("unavailable"), {
			status: "unavailable",
			label: "Sin dato comparable",
			shortLabel: "Sin dato",
		});
	});

	it("builds canonical duel URLs with optional rounds and windowMode query params", () => {
		assert.equal(
			buildDuelUrl({ blue: "petro-2022", red: "duque-2018" }),
			"/duelo/petro-2022/duque-2018/",
		);
		assert.equal(
			buildDuelUrl({
				blue: "petro-2022",
				red: "duque-2018",
				rounds: DEFAULT_INDICATOR_IDS,
			}),
			"/duelo/petro-2022/duque-2018/",
		);
		assert.equal(
			buildDuelUrl({
				blue: "petro-2022",
				red: "espriella-2026",
				windowMode: "equal-window",
			}),
			"/duelo/petro-2022/espriella-2026/?ventana=igual",
		);
		assert.equal(
			buildDuelUrl({
				blue: "uribe-2002",
				red: "santos-2010",
				rounds: ["salario_minimo", "gasolina", "pobreza", "ied", "agro", "turismo"],
				windowMode: "equal-window",
			}),
			"/duelo/uribe-2002/santos-2010/?rondas=salario_minimo%2Cgasolina%2Cpobreza%2Cied%2Cagro%2Cturismo&ventana=igual",
		);
	});

	it("generates <= 12-word comparison lines for all 12x11x14 pairs in full and equal-window modes", () => {
		const modes: WindowMode[] = ["full", "equal-window"];
		let checked = 0;

		for (const mode of modes) {
			for (const blue of MANDATES) {
				for (const red of MANDATES) {
					if (blue.slug === red.slug) continue;
					for (const ind of INDICATORS) {
						const round = evaluateRound(
							ind,
							getMandateRecord(blue.slug, ind.id, mode),
							getMandateRecord(red.slug, ind.id, mode),
						);
						const line = buildRoundComparisonLine(round, blue, red);
						const words = countWords(line);
						assert.ok(words > 0, `Empty line for ${blue.slug} vs ${red.slug} (${ind.id}, ${mode})`);
						assert.ok(
							words <= 12,
							`Line exceeded 12 words (${words}): "${line}" [${blue.slug} vs ${red.slug}, ${ind.id}, ${mode}]`,
						);
						assert.ok(
							line.includes(blue.shortName) && line.includes(red.shortName),
							`Line must mention both contenders: "${line}"`,
						);
						checked += 1;
					}
				}
			}
		}

		assert.equal(checked, 12 * 11 * 14 * 2);
	});
});
