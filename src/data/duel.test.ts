import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MANDATES } from "./mandates.ts";
import {
	IS_DEMO_DATA,
	INDICATORS,
	DEFAULT_INDICATOR_IDS,
	OFFICIAL_RESULTS,
	resolveIndicators,
	evaluateRound,
	evaluateDuel,
	tallyDuel,
	formatPlainDelta,
	getIndicatorById,
	type IndicatorId,
} from "./duel.ts";

describe("official dataset integrity", () => {
	it("disables demo data flag and defines 14 indicators with 6 defaults", () => {
		assert.equal(IS_DEMO_DATA, false);
		assert.equal(INDICATORS.length, 14);
		assert.equal(DEFAULT_INDICATOR_IDS.length, 6);
	});

	it("provides traceable records for all 12 mandates and 14 indicators", () => {
		assert.equal(MANDATES.length, 12);
		for (const mandate of MANDATES) {
			const table = OFFICIAL_RESULTS[mandate.slug];
			assert.ok(table, `Missing mandate table for ${mandate.slug}`);
			for (const ind of INDICATORS) {
				const rec = table[ind.id];
				assert.ok(rec, `Missing indicator ${ind.id} for ${mandate.slug}`);
				assert.ok(rec.institution.trim().length > 0);
				assert.ok(rec.seriesName.trim().length > 0);
				assert.match(rec.sourceUrl, /^https:\/\//);
				assert.match(rec.cutoffDate, /^\d{4}-\d{2}-\d{2}$/);
				assert.ok(rec.explanation.trim().length > 0);
				if (rec.status === "unavailable") {
					assert.equal(rec.value, null);
				} else {
					assert.equal(typeof rec.value, "number");
					assert.ok(Number.isFinite(rec.value));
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

	it("formats plain-language deltas and unavailable states", () => {
		const inflacion = getIndicatorById("inflacion");
		const dolar = getIndicatorById("dolar");
		assert.equal(formatPlainDelta(null, inflacion, "unavailable"), "Sin dato oficial");
		assert.equal(formatPlainDelta(0, inflacion, "verified"), "Sin cambio");
		assert.equal(formatPlainDelta(-2.5, inflacion, "verified"), "Bajó 2,5 pts");
		assert.equal(formatPlainDelta(48.3, dolar, "verified"), "Subió 48,3%");
	});
});
