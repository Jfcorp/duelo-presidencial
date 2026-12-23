import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MANDATES, getMandateBySlug } from "./mandates.ts";
import { INDICATORS, type DataStatus } from "./duel.ts";
import {
	SERIES_INDICATOR_IDS,
	ANNUAL_SERIES,
	EXTERNAL_SHOCKS,
	CLASSIC_DUELS,
	getDuelOfTheDay,
	getIndicatorRanking,
	getShocksForMandate,
	getMandateSeriesSummary,
} from "./series.ts";

describe("annual series and external shocks integrity", () => {
	it("covers all 12 mandates x 6 series indicators with traceable metadata and null handling", () => {
		assert.equal(SERIES_INDICATOR_IDS.length, 6);
		const validStatuses = new Set<DataStatus>([
			"verified",
			"provisional",
			"methodology-break",
			"unavailable",
		]);

		for (const mandate of MANDATES) {
			const perMandate = ANNUAL_SERIES[mandate.slug];
			assert.ok(perMandate, `Missing annual series for ${mandate.slug}`);

			for (const indId of SERIES_INDICATOR_IDS) {
				const entry = perMandate[indId];
				assert.ok(entry, `Missing annual series ${indId} for ${mandate.slug}`);
				assert.equal(entry.mandateSlug, mandate.slug);
				assert.equal(entry.indicatorId, indId);
				assert.equal(entry.values.length, 4);
				assert.equal(entry.yearLabels.length, 4);
				assert.ok(validStatuses.has(entry.status));
				assert.ok(entry.institution.trim().length > 0);
				assert.ok(entry.seriesName.trim().length > 0);
				assert.match(entry.sourceUrl, /^https:\/\//);
				assert.match(entry.cutoffDate, /^\d{4}-\d{2}-\d{2}$/);

				for (const v of entry.values) {
					assert.ok(v === null || (typeof v === "number" && Number.isFinite(v)));
				}
				if (entry.values.every((v) => v === null)) {
					assert.equal(entry.status, "unavailable");
				}
			}
		}

		// Ongoing/unverified years remain null rather than estimated
		for (const indId of SERIES_INDICATOR_IDS) {
			const espriella = ANNUAL_SERIES["espriella-2026"][indId];
			assert.deepEqual(espriella.values.slice(1), [null, null, null]);
		}
		assert.equal(ANNUAL_SERIES["petro-2022"].desempleo.values[3], null);
		assert.equal(ANNUAL_SERIES["petro-2022"].pib.values[3], null);
		assert.equal(ANNUAL_SERIES["petro-2022"].salario_minimo.values[3], null);
	});

	it("validates EXTERNAL_SHOCKS and helper lookups", () => {
		assert.ok(EXTERNAL_SHOCKS.length >= 6);
		const ids = new Set<string>();

		for (const shock of EXTERNAL_SHOCKS) {
			assert.ok(shock.id.trim().length > 0);
			assert.ok(!ids.has(shock.id), `Duplicate shock id: ${shock.id}`);
			ids.add(shock.id);
			assert.ok(shock.mandates.length > 0);
			assert.ok(shock.icon.trim().length > 0);
			assert.ok(shock.title.trim().length > 0);
			assert.ok(shock.summary.trim().length > 0);

			for (const slug of shock.mandates) {
				assert.ok(getMandateBySlug(slug), `Invalid shock mandate slug: ${slug}`);
				const yrIdx = shock.yearIndexByMandate[slug];
				assert.ok(yrIdx === 1 || yrIdx === 2 || yrIdx === 3 || yrIdx === 4);
			}
		}

		const duqueShocks = getShocksForMandate("duque-2018").map((s) => s.id);
		assert.ok(duqueShocks.includes("pandemia-covid-2020"));
		assert.ok(duqueShocks.includes("guerra-ucrania-2022"));

		const petroSummary = getMandateSeriesSummary("petro-2022");
		assert.equal(petroSummary.mandate?.slug, "petro-2022");
		assert.equal(Object.keys(petroSummary.series).length, 6);
		assert.ok(petroSummary.shocks.length >= 2);
	});

	it("validates CLASSIC_DUELS slugs and distinct contenders", () => {
		assert.ok(CLASSIC_DUELS.length >= 5);
		const ids = new Set<string>();

		for (const duel of CLASSIC_DUELS) {
			assert.ok(!ids.has(duel.id), `Duplicate classic duel id: ${duel.id}`);
			ids.add(duel.id);
			assert.notEqual(duel.blue, duel.red);
			assert.ok(getMandateBySlug(duel.blue), `Invalid blue slug: ${duel.blue}`);
			assert.ok(getMandateBySlug(duel.red), `Invalid red slug: ${duel.red}`);
			assert.ok(duel.title.trim().length > 0);
			assert.ok(duel.subtitle.trim().length > 0);
		}
	});
});

describe("getDuelOfTheDay", () => {
	it("is deterministic for America/Bogota (UTC-5) calendar dates", () => {
		// 2026-08-08T04:59:59Z -> 2026-08-07 23:59:59 in Bogota
		const sameDayMorning = new Date("2026-08-07T06:00:00Z");
		const sameDayNight = new Date("2026-08-08T04:59:59Z");
		// 2026-08-08T05:00:00Z -> 2026-08-08 00:00:00 in Bogota
		const nextDayStart = new Date("2026-08-08T05:00:00Z");

		const d1 = getDuelOfTheDay(sameDayMorning);
		const d2 = getDuelOfTheDay(sameDayNight);
		const d3 = getDuelOfTheDay(nextDayStart);

		assert.equal(d1.dateKey, "2026-08-07");
		assert.equal(d2.dateKey, "2026-08-07");
		assert.equal(d3.dateKey, "2026-08-08");

		assert.equal(d1.blue.slug, d2.blue.slug);
		assert.equal(d1.red.slug, d2.red.slug);
		assert.equal(d1.url, d2.url);

		assert.notEqual(d1.blue.slug, d1.red.slug);
		assert.equal(d1.url, `/duelo/${d1.blue.slug}/${d1.red.slug}/`);
		assert.notEqual(d3.blue.slug, d3.red.slug);
	});
});

describe("getIndicatorRanking", () => {
	it("sorts ranked mandates by direction and keeps unavailable mandates separate", () => {
		for (const mode of ["full", "equal-window"] as const) {
			for (const ind of INDICATORS) {
				const res = getIndicatorRanking(ind.id, mode);
				assert.equal(res.indicator.id, ind.id);
				assert.equal(res.windowMode, mode);
				assert.equal(res.ranked.length + res.unavailable.length, MANDATES.length);

				const seenSlugs = new Set<string>();
				for (let i = 0; i < res.ranked.length; i += 1) {
					const entry = res.ranked[i];
					assert.equal(entry.rank, i + 1);
					assert.equal(typeof entry.value, "number");
					assert.notEqual(entry.record.status, "unavailable");
					assert.ok(!seenSlugs.has(entry.mandate.slug));
					seenSlugs.add(entry.mandate.slug);

					if (i > 0) {
						const prev = res.ranked[i - 1].value!;
						const curr = entry.value!;
						if (ind.direction === "lower-is-better") {
							assert.ok(prev <= curr, `Expected ascending order for ${ind.id} (${mode})`);
						} else {
							assert.ok(prev >= curr, `Expected descending order for ${ind.id} (${mode})`);
						}
					}
				}

				for (const entry of res.unavailable) {
					assert.equal(entry.rank, null);
					assert.equal(entry.value, null);
					assert.equal(entry.record.status, "unavailable");
					assert.ok(!seenSlugs.has(entry.mandate.slug));
					seenSlugs.add(entry.mandate.slug);
				}

				assert.equal(seenSlugs.size, MANDATES.length);
			}
		}
	});

	it("excludes espriella-2026 from desempleo ranking in full mode and includes it in equal-window mode", () => {
		const fullDesempleo = getIndicatorRanking("desempleo", "full");
		assert.equal(fullDesempleo.ranked.length, 11);
		assert.equal(fullDesempleo.unavailable.length, 1);
		assert.ok(fullDesempleo.unavailable.some((u) => u.mandate.slug === "espriella-2026"));

		const equalDesempleo = getIndicatorRanking("desempleo", "equal-window");
		assert.ok(equalDesempleo.ranked.some((r) => r.mandate.slug === "espriella-2026"));
	});
});
