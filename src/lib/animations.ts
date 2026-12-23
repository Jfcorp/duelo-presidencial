import gsap from "gsap";

export interface CurtainFighter {
	avatar: string;
	shortName: string;
	period: string;
}

export function prefersReducedMotion(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function populateCurtain(
	curtain: HTMLElement,
	blue: CurtainFighter,
	red: CurtainFighter,
): void {
	for (const [side, fighter] of [
		["blue", blue],
		["red", red],
	] as const) {
		const img = curtain.querySelector<HTMLImageElement>(`[data-curtain-avatar="${side}"]`);
		if (img) img.src = fighter.avatar;
		const nameEl = curtain.querySelector<HTMLElement>(`[data-curtain-name="${side}"]`);
		if (nameEl) nameEl.textContent = fighter.shortName;
		const periodEl = curtain.querySelector<HTMLElement>(`[data-curtain-period="${side}"]`);
		if (periodEl) periodEl.textContent = fighter.period;
	}
}

const POSTER_TILT_DEG = -2;

function getCurtainNodes(curtain: HTMLElement) {
	return {
		left: curtain.querySelector<HTMLElement>(".curtain-panel-l")!,
		right: curtain.querySelector<HTMLElement>(".curtain-panel-r")!,
		avatars: curtain.querySelectorAll<HTMLElement>(".curtain-avatar"),
		plates: curtain.querySelectorAll<HTMLElement>(".curtain-plate"),
		crack: curtain.querySelector<SVGElement>(".curtain-crack")!,
		vsWrap: curtain.querySelector<HTMLElement>(".curtain-vs")!,
		vsInner: curtain.querySelector<HTMLElement>(".curtain-vs-inner")!,
	};
}

/**
 * Closes the interlocking lightning curtain over the Home page, slams the giant VS,
 * holds briefly for face-off impact, and invokes `onDone`.
 */
export function playCurtainClose(curtain: HTMLElement, onDone: () => void): () => void {
	if (prefersReducedMotion()) {
		onDone();
		return () => {};
	}

	const n = getCurtainNodes(curtain);
	let finished = false;
	const finish = () => {
		if (finished) return;
		finished = true;
		tl.kill();
		onDone();
	};

	document.documentElement.style.overflow = "hidden";
	curtain.classList.remove("hidden");

	gsap.set(n.left, { x: 0, xPercent: -100 });
	gsap.set(n.right, { x: 0, xPercent: 100 });
	gsap.set(n.avatars, { opacity: 0, scale: 1.12, y: 24 });
	gsap.set(n.plates, { opacity: 0, y: 18 });
	gsap.set(n.crack, { opacity: 0, clipPath: "inset(0 0 100% 0)" });
	gsap.set(n.vsWrap, { opacity: 0 });
	gsap.set(n.vsInner, { scale: 3.2, rotation: POSTER_TILT_DEG, opacity: 0 });

	const tl = gsap.timeline({ onComplete: finish });
	tl.to(n.left, { x: 0, xPercent: 0, duration: 0.4, ease: "power4.in" }, 0)
		.to(n.right, { x: 0, xPercent: 0, duration: 0.4, ease: "power4.in" }, 0)
		// Impact: continuous crack wipe top-to-bottom + screen shake + avatars & nameplates
		.set(n.crack, { opacity: 1 }, 0.39)
		.to(n.crack, { clipPath: "inset(0 0 0% 0)", duration: 0.22, ease: "power2.out" }, 0.4)
		.to(
			curtain,
			{
				keyframes: [
					{ x: -7, y: 3, duration: 0.05 },
					{ x: 6, y: -4, duration: 0.05 },
					{ x: -5, y: -2, duration: 0.05 },
					{ x: 4, y: 2, duration: 0.05 },
					{ x: 0, y: 0, duration: 0.06 },
				],
			},
			0.4,
		)
		.to(
			n.avatars,
			{ opacity: 1, scale: 1, y: 0, duration: 0.32, ease: "back.out(1.4)" },
			0.42,
		)
		.to(
			n.plates,
			{ opacity: 1, y: 0, duration: 0.24, ease: "power2.out" },
			0.48,
		)
		// Giant VS slam with bounce
		.set(n.vsWrap, { opacity: 1 }, 0.56)
		.to(
			n.vsInner,
			{ scale: 1, rotation: POSTER_TILT_DEG, opacity: 1, duration: 0.48, ease: "back.out(1.9)" },
			0.56,
		)
		// Brief face-off hold before navigating
		.to({}, { duration: 0.55 });

	curtain.addEventListener("click", finish, { once: true });
	return finish;
}

/**
 * Opens the curtain on `/duelo` (seamlessly if arriving from the Home curtain,
 * or with a quick close -> open sequence on direct navigation).
 */
export function playCurtainOpen(curtain: HTMLElement, fromHomeCurtain: boolean): Promise<void> {
	return new Promise((resolve) => {
		if (prefersReducedMotion()) {
			curtain.remove();
			document.documentElement.style.overflow = "";
			resolve();
			return;
		}

		const n = getCurtainNodes(curtain);
		let done = false;
		const cleanup = () => {
			if (done) return;
			done = true;
			tl.kill();
			curtain.remove();
			document.documentElement.style.overflow = "";
			resolve();
		};

		document.documentElement.style.overflow = "hidden";
		curtain.classList.remove("hidden");

		const tl = gsap.timeline({ onComplete: cleanup });

		if (fromHomeCurtain) {
			gsap.set([n.left, n.right], { x: 0, xPercent: 0 });
			gsap.set(n.avatars, { opacity: 1, scale: 1, y: 0 });
			gsap.set(n.plates, { opacity: 1, y: 0 });
			gsap.set(n.crack, { opacity: 1, clipPath: "inset(0 0 0% 0)" });
			gsap.set(n.vsWrap, { opacity: 1 });
			gsap.set(n.vsInner, { scale: 1, rotation: POSTER_TILT_DEG, opacity: 1 });

			tl.to({}, { duration: 0.16 })
				.to([n.vsWrap, n.crack], { opacity: 0, duration: 0.18, ease: "power2.out" })
				.to(n.left, { x: 0, xPercent: -102, duration: 0.52, ease: "power3.inOut" }, "-=0.06")
				.to(n.right, { x: 0, xPercent: 102, duration: 0.52, ease: "power3.inOut" }, "<");
		} else {
			gsap.set(n.left, { x: 0, xPercent: -100 });
			gsap.set(n.right, { x: 0, xPercent: 100 });
			gsap.set(n.avatars, { opacity: 0, scale: 1.12, y: 24 });
			gsap.set(n.plates, { opacity: 0, y: 18 });
			gsap.set(n.crack, { opacity: 0, clipPath: "inset(0 0 100% 0)" });
			gsap.set(n.vsWrap, { opacity: 0 });
			gsap.set(n.vsInner, { scale: 3.2, rotation: POSTER_TILT_DEG, opacity: 0 });

			tl.to(n.left, { x: 0, xPercent: 0, duration: 0.38, ease: "power4.in" }, 0)
				.to(n.right, { x: 0, xPercent: 0, duration: 0.38, ease: "power4.in" }, 0)
				.set(n.crack, { opacity: 1 }, 0.37)
				.to(n.crack, { clipPath: "inset(0 0 0% 0)", duration: 0.22, ease: "power2.out" }, 0.38)
				.to(n.avatars, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(1.4)" }, 0.4)
				.to(n.plates, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.44)
				.set(n.vsWrap, { opacity: 1 }, 0.5)
				.to(n.vsInner, { scale: 1, rotation: POSTER_TILT_DEG, opacity: 1, duration: 0.45, ease: "back.out(1.9)" }, 0.5)
				.to({}, { duration: 0.48 })
				.to([n.vsWrap, n.crack], { opacity: 0, duration: 0.18, ease: "power2.out" })
				.to(n.left, { x: 0, xPercent: -102, duration: 0.5, ease: "power3.inOut" }, "-=0.06")
				.to(n.right, { x: 0, xPercent: 102, duration: 0.5, ease: "power3.inOut" }, "<");
		}

		curtain.addEventListener("click", cleanup, { once: true });
	});
}

export function animateBars(
	blueBar: HTMLElement,
	redBar: HTMLElement,
	bluePct: number,
	redPct: number,
): Promise<void> {
	return new Promise((resolve) => {
		if (prefersReducedMotion()) {
			blueBar.style.width = `${bluePct}%`;
			redBar.style.width = `${redPct}%`;
			resolve();
			return;
		}
		gsap.killTweensOf([blueBar, redBar]);
		const tl = gsap.timeline({ onComplete: resolve });
		tl.to(blueBar, { width: `${bluePct}%`, duration: 0.85, ease: "power3.out" }, 0).to(
			redBar,
			{ width: `${redPct}%`, duration: 0.85, ease: "power3.out" },
			0,
		);
	});
}

export interface ClashParams {
	arena: HTMLElement;
	blueEl: HTMLElement;
	redEl: HTMLElement;
	burstEl: HTMLElement;
	winSide: "blue" | "red" | "tie";
	winStamp: HTMLElement | null;
	loseStars: HTMLElement | null;
	lungeDist: number;
}

export function animateRoundClash(p: ClashParams): Promise<void> {
	return new Promise((resolve) => {
		const { arena, blueEl, redEl, burstEl, winSide, winStamp, loseStars, lungeDist } = p;
		if (prefersReducedMotion()) {
			if (winSide !== "tie") {
				const winEl = winSide === "blue" ? blueEl : redEl;
				const loseEl = winSide === "blue" ? redEl : blueEl;
				winEl.classList.add("fighter-winner");
				loseEl.classList.add("fighter-loser");
				winStamp?.classList.remove("hidden");
				loseStars?.classList.remove("hidden");
			}
			setTimeout(resolve, 300);
			return;
		}

		const tl = gsap.timeline({ onComplete: resolve });

		// 1. Both fighters lunge toward center
		tl.to(blueEl, { x: lungeDist, scale: 1.05, duration: 0.34, ease: "power4.in" }, 0)
			.to(redEl, { x: -lungeDist, scale: 1.05, duration: 0.34, ease: "power4.in" }, 0)
			// 2. Impact: burst pop + ring shake
			.call(() => {
				burstEl.classList.remove("hidden");
				gsap.set(burstEl, { scale: 0, rotation: -10, opacity: 0 });
			})
			.to(burstEl, { scale: 1, rotation: POSTER_TILT_DEG, opacity: 1, duration: 0.32, ease: "back.out(2.2)" })
			.to(
				arena,
				{
					keyframes: [
						{ x: -7, y: 3, rotation: -0.5, duration: 0.06 },
						{ x: 6, y: -4, rotation: 0.5, duration: 0.06 },
						{ x: -5, y: -2, rotation: -0.3, duration: 0.06 },
						{ x: 4, y: 2, rotation: 0.3, duration: 0.06 },
						{ x: 0, y: 0, rotation: 0, duration: 0.08 },
					],
				},
				"<",
			)
			.to({}, { duration: 0.24 })
			// 3. Return to corners: winner glows + ¡GANA!, loser stays in corner seeing stars
			.call(() => {
				burstEl.classList.add("hidden");
				if (winSide !== "tie") {
					const winEl = winSide === "blue" ? blueEl : redEl;
					const loseEl = winSide === "blue" ? redEl : blueEl;
					winEl.classList.add("fighter-winner");
					loseEl.classList.add("fighter-loser", "fighter-dizzy");
					if (winStamp) {
						winStamp.classList.remove("hidden");
						gsap.fromTo(
							winStamp,
							{ scale: 2.2, rotation: -10, opacity: 0 },
							{ scale: 1, rotation: POSTER_TILT_DEG, opacity: 1, duration: 0.36, ease: "back.out(2)" },
						);
					}
					if (loseStars) {
						loseStars.classList.remove("hidden");
						gsap.fromTo(
							loseStars,
							{ scale: 0.4, opacity: 0 },
							{ scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.8)" },
						);
					}
				}
			});

		if (winSide === "blue") {
			tl.to(blueEl, { x: 0, scale: 1.07, duration: 0.38, ease: "back.out(1.5)" })
				.to(redEl, { x: 0, scale: 0.95, duration: 0.38, ease: "power2.out" }, "<");
		} else if (winSide === "red") {
			tl.to(redEl, { x: 0, scale: 1.07, duration: 0.38, ease: "back.out(1.5)" })
				.to(blueEl, { x: 0, scale: 0.95, duration: 0.38, ease: "power2.out" }, "<");
		} else {
			tl.to([blueEl, redEl], { x: 0, scale: 1, duration: 0.35, ease: "power2.out" });
		}
	});
}

export function resetFighterTweens(blueEl: HTMLElement, redEl: HTMLElement): void {
	gsap.killTweensOf([blueEl, redEl]);
	gsap.set([blueEl, redEl], { clearProps: "transform" });
}

export function animateVerdictEntrance(verdictEl: HTMLElement): void {
	if (prefersReducedMotion()) return;

	const hero = verdictEl.querySelector<HTMLElement>("[data-verdict-hero]");
	const plate = verdictEl.querySelector<HTMLElement>("[data-verdict-plate]");
	const cards = verdictEl.querySelectorAll<HTMLElement>("[data-verdict-card]");

	const tl = gsap.timeline();
	if (hero) {
		tl.fromTo(
			hero,
			{ y: 44, scale: 0.88, opacity: 0 },
			{ y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "back.out(1.4)" },
		);
	}
	if (plate) {
		tl.fromTo(
			plate,
			{ y: 18, scale: 0.94, opacity: 0 },
			{ y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "back.out(1.6)" },
			"-=0.25",
		);
	}
	if (cards.length > 0) {
		tl.fromTo(
			cards,
			{ y: 20, opacity: 0 },
			{ y: 0, opacity: 1, duration: 0.36, stagger: 0.08, ease: "power3.out" },
			"-=0.15",
		);
	}
}
