import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_URL || "http://localhost:4321";

async function runDesktopFlow(browser) {
	const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
	const page = await context.newPage();
	const errors = [];
	page.on("pageerror", (err) => errors.push(err.message));

	await page.goto(BASE_URL, { waitUntil: "networkidle" });

	// Select two presidents
	await page.locator('[data-mandate-card][data-slug="petro-2022"]').click();
	await page.locator('[data-mandate-card][data-slug="uribe-2002"]').click();

	const startBtn = page.locator("[data-start-duel]");
	await startBtn.click({ force: true });

	// Wait for curtain close sequence + navigation to /duelo/...
	await page.waitForURL(/\/duelo\/petro-2022\/uribe-2002/, { timeout: 10000 });

	// Verify duel ring is visible once curtain finishes opening
	await page.waitForSelector("[data-duel-curtain]", { state: "detached", timeout: 10000 });
	await page.waitForSelector('[data-fighter="blue"]', { state: "visible", timeout: 5000 });
	await page.waitForSelector('[data-fighter="red"]', { state: "visible", timeout: 5000 });

	// Let round 1 start visibly
	await page.waitForTimeout(800);

	// Test Back button!
	await page.goBack({ waitUntil: "domcontentloaded" });
	await page.waitForTimeout(300);

	const backState = await page.evaluate(() => {
		const curtain = document.querySelector("[data-duel-curtain]");
		return {
			pathname: window.location.pathname,
			curtainHidden: curtain ? curtain.classList.contains("hidden") : true,
			htmlOverflow: document.documentElement.style.overflow,
		};
	});

	assert.equal(backState.pathname, "/", "Back should return to /");
	assert.equal(backState.curtainHidden, true, "Curtain must be hidden after Back");
	assert.notEqual(backState.htmlOverflow, "hidden", "Scroll must not stay locked after Back");

	// Verify "Comenzar duelo" works again after Back
	await page.locator("[data-start-duel]").click({ force: true });
	await page.waitForURL(/\/duelo\/petro-2022\/uribe-2002/, { timeout: 10000 });
	await page.waitForSelector("[data-duel-curtain]", { state: "detached", timeout: 10000 });

	assert.equal(errors.length, 0, `Unexpected page errors: ${errors.join("; ")}`);
	await context.close();
	console.log("PASS: Desktop curtain + Back button flow");
}

async function runMobileFlow(browser) {
	const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
	const page = await context.newPage();
	const errors = [];
	page.on("pageerror", (err) => errors.push(err.message));

	await page.goto(BASE_URL, { waitUntil: "networkidle" });
	await page.locator('[data-mandate-card][data-slug="petro-2022"]').click();
	await page.locator('[data-mandate-card][data-slug="uribe-2002"]').click();

	await page.locator("[data-start-duel]").click({ force: true });

	// Wait until both presidents and VS are visible inside the closed curtain (~1.25s)
	await page.waitForTimeout(1250);
	const layout = await page.evaluate(() => {
		const blueAv = document.querySelector('[data-curtain-avatar="blue"]')?.getBoundingClientRect();
		const redAv = document.querySelector('[data-curtain-avatar="red"]')?.getBoundingClientRect();
		const vs = document.querySelector(".curtain-vs")?.getBoundingClientRect();
		return { blueAv, redAv, vs, vw: window.innerWidth, vh: window.innerHeight };
	});

	if (layout.blueAv && layout.redAv && layout.vs) {
		assert.ok(layout.blueAv.height > 200, `Mobile blue avatar too small: ${layout.blueAv.height}px`);
		assert.ok(layout.redAv.height > 200, `Mobile red avatar too small: ${layout.redAv.height}px`);
		assert.ok(layout.blueAv.top < layout.vh * 0.45, "Blue avatar should be in top half on mobile");
		assert.ok(layout.redAv.bottom > layout.vh * 0.55, "Red avatar should be in bottom half on mobile");
	}

	await page.waitForURL(/\/duelo\/petro-2022\/uribe-2002/, { timeout: 10000 });
	await page.waitForSelector("[data-duel-curtain]", { state: "detached", timeout: 10000 });

	// Test Back on mobile too
	await page.goBack({ waitUntil: "domcontentloaded" });
	await page.waitForTimeout(300);
	const curtainHidden = await page.evaluate(
		() => document.querySelector("[data-duel-curtain]")?.classList.contains("hidden") ?? true,
	);
	assert.equal(curtainHidden, true, "Mobile curtain must be hidden after Back");

	assert.equal(errors.length, 0, `Unexpected mobile page errors: ${errors.join("; ")}`);
	await context.close();
	console.log("PASS: Mobile curtain + Back button flow");
}

let browser;
try {
	browser = await chromium.launch({ channel: "chrome", headless: false, slowMo: 80 });
} catch {
	browser = await chromium.launch({ channel: "msedge", headless: false, slowMo: 80 });
}
try {
	await runDesktopFlow(browser);
	await runMobileFlow(browser);
} finally {
	await browser.close();
}
