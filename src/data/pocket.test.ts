import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MANDATES } from "./mandates.ts";
import {
	POCKET_ITEM_IDS,
	DEFAULT_MONTHLY_SALARY_COP,
	SALARY_PRESETS_COP,
	POCKET_ITEMS_BY_MANDATE,
	calculatePocketPower,
	type PocketBasketItem,
} from "./pocket.ts";

describe("pocket dataset integrity", () => {
	it("defines default 2026 SMMLV, presets, and 4 items for every mandate", () => {
		assert.equal(DEFAULT_MONTHLY_SALARY_COP, 1_750_905);
		assert.equal(SALARY_PRESETS_COP.length, 4);
		assert.equal(SALARY_PRESETS_COP[0].value, DEFAULT_MONTHLY_SALARY_COP);
		assert.deepEqual(POCKET_ITEM_IDS, ["dolares", "gasolina", "mercados", "arriendo"]);

		for (const mandate of MANDATES) {
			const items = POCKET_ITEMS_BY_MANDATE[mandate.slug];
			assert.ok(items, `Missing pocket items for ${mandate.slug}`);
			for (const itemId of POCKET_ITEM_IDS) {
				const item = items[itemId];
				assert.ok(item, `Missing pocket item ${itemId} for ${mandate.slug}`);
				assert.ok(item.institution.trim().length > 0);
				assert.ok(item.seriesName.trim().length > 0);
				assert.match(item.sourceUrl, /^https:\/\//);
				assert.match(item.cutoffDate, /^\d{4}-\d{2}-\d{2}$/);
			}
		}
	});

	it("marks mercados and arriendo as unavailable across mandates without fabricating prices", () => {
		for (const mandate of MANDATES) {
			for (const itemId of ["mercados", "arriendo"] as const) {
				const item = POCKET_ITEMS_BY_MANDATE[mandate.slug][itemId];
				assert.equal(item.status, "unavailable");
				assert.equal(item.startPriceCop, null);
				assert.equal(item.endPriceCop, null);

				const res = calculatePocketPower(DEFAULT_MONTHLY_SALARY_COP, item);
				assert.equal(res.status, "unavailable");
				assert.equal(res.startUnits, null);
				assert.equal(res.endUnits, null);
				assert.equal(res.netChangePct, null);
				assert.equal(res.labelStart, "Sin dato comparable");
				assert.equal(res.labelEnd, "Sin dato comparable");
			}
		}
	});
});

describe("calculatePocketPower", () => {
	it("computes purchasing power accurately for verified items and handles singular labels", () => {
		const petroGas = POCKET_ITEMS_BY_MANDATE["petro-2022"].gasolina;
		assert.equal(petroGas.status, "verified");

		const res = calculatePocketPower(DEFAULT_MONTHLY_SALARY_COP, petroGas);
		assert.equal(res.itemId, "gasolina");
		assert.equal(res.status, "verified");
		assert.ok(res.startUnits !== null && res.endUnits !== null && res.netChangePct !== null);
		assert.ok(Math.abs(res.startUnits - DEFAULT_MONTHLY_SALARY_COP / 10123) < 1e-9);
		assert.ok(Math.abs(res.endUnits - DEFAULT_MONTHLY_SALARY_COP / 15886) < 1e-9);
		assert.ok(res.netChangePct < 0);
		assert.match(res.labelStart, /galones$/);

		const exactOne = calculatePocketPower(petroGas.startPriceCop!, petroGas);
		assert.equal(exactOne.labelStart, "1 galón");
	});

	it("preserves methodology-break (empalmado) and provisional statuses", () => {
		const gaviriaDolares = POCKET_ITEMS_BY_MANDATE["gaviria-1990"].dolares;
		assert.equal(gaviriaDolares.status, "methodology-break");
		const empalmadoRes = calculatePocketPower(2_000_000, gaviriaDolares);
		assert.equal(empalmadoRes.status, "methodology-break");
		assert.ok(empalmadoRes.startUnits !== null && empalmadoRes.endUnits !== null);
		assert.ok(empalmadoRes.netChangePct !== null && empalmadoRes.netChangePct < 0);

		const espriellaDolares = POCKET_ITEMS_BY_MANDATE["espriella-2026"].dolares;
		assert.equal(espriellaDolares.status, "provisional");
		const provisionalRes = calculatePocketPower(4_000_000, espriellaDolares);
		assert.equal(provisionalRes.status, "provisional");
		assert.ok(provisionalRes.startUnits !== null && provisionalRes.endUnits !== null);
		assert.ok(provisionalRes.netChangePct !== null && provisionalRes.netChangePct < 0);

		const espriellaGas = POCKET_ITEMS_BY_MANDATE["espriella-2026"].gasolina;
		assert.equal(espriellaGas.status, "unavailable");
		assert.equal(calculatePocketPower(4_000_000, espriellaGas).status, "unavailable");
	});

	it("returns invalid-salary for zero, negative, NaN, and non-finite inputs", () => {
		const item = POCKET_ITEMS_BY_MANDATE["petro-2022"].dolares;
		for (const salary of [0, -1, -500_000, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
			const res = calculatePocketPower(salary, item);
			assert.equal(res.itemId, "dolares");
			assert.equal(res.status, "invalid-salary");
			assert.equal(res.startUnits, null);
			assert.equal(res.endUnits, null);
			assert.equal(res.netChangePct, null);
			assert.equal(res.labelStart, "Salario inválido");
			assert.equal(res.labelEnd, "Salario inválido");
		}
	});

	it("returns unavailable when item prices are missing or non-positive", () => {
		const malformedItem: PocketBasketItem = {
			...POCKET_ITEMS_BY_MANDATE["petro-2022"].dolares,
			startPriceCop: 0,
		};
		const res = calculatePocketPower(DEFAULT_MONTHLY_SALARY_COP, malformedItem);
		assert.equal(res.status, "unavailable");
		assert.equal(res.startUnits, null);
		assert.equal(res.endUnits, null);
		assert.equal(res.netChangePct, null);
	});

	it("matches singular unit when formatted units round to 1 (0.95 boundary)", () => {
		const uribeGas = POCKET_ITEMS_BY_MANDATE["uribe-2002"].gasolina;
		const res = calculatePocketPower(uribeGas.startPriceCop! * 0.95, uribeGas);
		assert.equal(res.labelStart, "1 galón");
	});
});
