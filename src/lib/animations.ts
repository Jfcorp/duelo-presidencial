import gsap from "gsap";

export interface CurtainFighter {
	avatar: string;
	shortName: string;
	period: string;
}

export function prefersReducedMotion(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function decodeImageSrc(src: string): Promise<void> {
	return new Promise((resolve) => {
		const img = new Image();
		img.src = src;
		const timer = window.setTimeout(resolve, 450);
		const done = () => {
			window.clearTimeout(timer);
			resolve();
		};
		if (typeof img.decode === "function") {
			img.decode().then(done, done);
		} else {
			img.onload = done;
			img.onerror = done;
		}
	});
}

export function preloadCurtainAvatars(blueSrc: string, redSrc: string): Promise<void> {
	return Promise.all([decodeImageSrc(blueSrc), decodeImageSrc(redSrc)]).then(() => undefined);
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
		if (img && img.getAttribute("src") !== fighter.avatar) {
			img.src = fighter.avatar;
		}
		const nameEl = curtain.querySelector<HTMLElement>(`[data-curtain-name="${side}"]`);
		if (nameEl && nameEl.textContent !== fighter.shortName) {
			nameEl.textContent = fighter.shortName;
		}
		const periodEl = curtain.querySelector<HTMLElement>(`[data-curtain-period="${side}"]`);
		if (periodEl && periodEl.textContent !== fighter.period) {
			periodEl.textContent = fighter.period;
		}
	}
}

const POSTER_TILT_DEG = -2;

function getCurtainNodes(curtain: HTMLElement) {
	return {
		left: curtain.querySelector<HTMLElement>(".curtain-panel-l")!,
		right: curtain.querySelector<HTMLElement>(".curtain-panel-r")!,
		blueAvatar: curtain.querySelector<HTMLElement>('[data-curtain-avatar="blue"]')!,
		redAvatar: curtain.querySelector<HTMLElement>('[data-curtain-avatar="red"]')!,
		bluePlate: curtain.querySelector<HTMLElement>(".curtain-panel-l .curtain-plate")!,
		redPlate: curtain.querySelector<HTMLElement>(".curtain-panel-r .curtain-plate")!,
		crackDesktop: curtain.querySelector<SVGElement>(".curtain-crack-desktop")!,
		crackMobile: curtain.querySelector<SVGElement>(".curtain-crack-mobile")!,
		vsWrap: curtain.querySelector<HTMLElement>(".curtain-vs")!,
		vsInner: curtain.querySelector<HTMLElement>(".curtain-vs-inner")!,
	};
}

/**
 * 1) Closes both curtains smoothly (left/right on desktop, top/bottom on mobile)
 * 2) Reveals first president (blue)
 * 3) Reveals VS emblem
 * 4) Reveals second president (red)
 * 5) Brief pause before navigating
 */
export function playCurtainClose(curtain: HTMLElement, onDone: () => void): () => void {
	if (prefersReducedMotion()) {
		onDone();
		return () => {};
	}

	const n = getCurtainNodes(curtain);
	const mm = gsap.matchMedia();
	let tl: gsap.core.Timeline | null = null;
	let finished = false;
	const finish = () => {
		if (finished) return;
		finished = true;
		tl?.kill();
		mm.revert();
		onDone();
	};

	document.documentElement.style.overflow = "hidden";
	curtain.classList.remove("hidden");

	mm.add(
		{
			isMobile: "(max-width: 639px)",
			isDesktop: "(min-width: 640px)",
			reduceMotion: "(prefers-reduced-motion: reduce)",
		},
		(context) => {
			const { isMobile, reduceMotion } = context.conditions as {
				isMobile: boolean;
				isDesktop: boolean;
				reduceMotion: boolean;
			};
			if (reduceMotion) {
				finish();
				return;
			}

			const activeCrack = isMobile ? n.crackMobile : n.crackDesktop;
			const crackStartClip = isMobile ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)";

			if (isMobile) {
				gsap.set(n.left, { xPercent: 0, yPercent: -100 });
				gsap.set(n.right, { xPercent: 0, yPercent: 100 });
			} else {
				gsap.set(n.left, { yPercent: 0, xPercent: -100 });
				gsap.set(n.right, { yPercent: 0, xPercent: 100 });
			}

			gsap.set([n.blueAvatar, n.redAvatar], { autoAlpha: 0, y: 16 });
			gsap.set([n.bluePlate, n.redPlate], { autoAlpha: 0, y: 12 });
			gsap.set(activeCrack, { autoAlpha: 0, clipPath: crackStartClip });
			gsap.set(n.vsWrap, { autoAlpha: 0 });
			gsap.set(n.vsInner, { scale: 0.85, rotation: POSTER_TILT_DEG, autoAlpha: 0 });

			tl = gsap.timeline({ onComplete: finish });

			// 1) Close both curtains smoothly
			if (isMobile) {
				tl.to(n.left, { yPercent: 0, duration: 0.42, ease: "power3.inOut" }, 0)
					.to(n.right, { yPercent: 0, duration: 0.42, ease: "power3.inOut" }, 0);
			} else {
				tl.to(n.left, { xPercent: 0, duration: 0.42, ease: "power3.inOut" }, 0)
					.to(n.right, { xPercent: 0, duration: 0.42, ease: "power3.inOut" }, 0);
			}

			tl.set(activeCrack, { autoAlpha: 1 }, 0.38)
				.to(activeCrack, { clipPath: "inset(0 0 0% 0)", duration: 0.2, ease: "power2.out" }, 0.4)
				// 2) First president appears (blue)
				.to(n.blueAvatar, { autoAlpha: 1, y: 0, duration: 0.26, ease: "power2.out" }, 0.5)
				.to(n.bluePlate, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.54)
				// 3) Versus appears
				.set(n.vsWrap, { autoAlpha: 1 }, 0.72)
				.to(
					n.vsInner,
					{ scale: 1, rotation: POSTER_TILT_DEG, autoAlpha: 1, duration: 0.26, ease: "back.out(1.6)" },
					0.72,
				)
				// 4) Second president appears (red)
				.to(n.redAvatar, { autoAlpha: 1, y: 0, duration: 0.26, ease: "power2.out" }, 0.94)
				.to(n.redPlate, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.98)
				// 5) Brief pause before opening on /duelo
				.to({}, { duration: 0.32 });
		},
	);

	curtain.addEventListener("click", finish, { once: true });
	return finish;
}

/**
 * 6) Opens the curtains on `/duelo` smoothly revealing the boxing ring.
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
		const mm = gsap.matchMedia();
		let tl: gsap.core.Timeline | null = null;
		let done = false;
		const cleanup = () => {
			if (done) return;
			done = true;
			tl?.kill();
			mm.revert();
			curtain.remove();
			document.documentElement.style.overflow = "";
			resolve();
		};

		document.documentElement.style.overflow = "hidden";
		curtain.classList.remove("hidden");

		mm.add(
			{
				isMobile: "(max-width: 639px)",
				isDesktop: "(min-width: 640px)",
				reduceMotion: "(prefers-reduced-motion: reduce)",
			},
			(context) => {
				const { isMobile, reduceMotion } = context.conditions as {
					isMobile: boolean;
					isDesktop: boolean;
					reduceMotion: boolean;
				};
				if (reduceMotion) {
					cleanup();
					return;
				}

				const activeCrack = isMobile ? n.crackMobile : n.crackDesktop;
				const crackStartClip = isMobile ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)";

				tl = gsap.timeline({ onComplete: cleanup });

				if (fromHomeCurtain) {
					gsap.set([n.left, n.right], { xPercent: 0, yPercent: 0 });
					gsap.set([n.blueAvatar, n.redAvatar, n.bluePlate, n.redPlate], { autoAlpha: 1, y: 0 });
					gsap.set(activeCrack, { autoAlpha: 1, clipPath: "inset(0 0 0% 0)" });
					gsap.set(n.vsWrap, { autoAlpha: 1 });
					gsap.set(n.vsInner, { scale: 1, rotation: POSTER_TILT_DEG, autoAlpha: 1 });

					tl.to({}, { duration: 0.12 })
						.to([n.vsWrap, activeCrack], { autoAlpha: 0, duration: 0.16, ease: "power2.out" });

					if (isMobile) {
						tl.to(n.left, { yPercent: -102, duration: 0.48, ease: "power3.inOut" }, "-=0.04")
							.to(n.right, { yPercent: 102, duration: 0.48, ease: "power3.inOut" }, "<");
					} else {
						tl.to(n.left, { xPercent: -102, duration: 0.48, ease: "power3.inOut" }, "-=0.04")
							.to(n.right, { xPercent: 102, duration: 0.48, ease: "power3.inOut" }, "<");
					}
				} else {
					if (isMobile) {
						gsap.set(n.left, { xPercent: 0, yPercent: -100 });
						gsap.set(n.right, { xPercent: 0, yPercent: 100 });
					} else {
						gsap.set(n.left, { yPercent: 0, xPercent: -100 });
						gsap.set(n.right, { yPercent: 0, xPercent: 100 });
					}

					gsap.set([n.blueAvatar, n.redAvatar], { autoAlpha: 0, y: 16 });
					gsap.set([n.bluePlate, n.redPlate], { autoAlpha: 0, y: 12 });
					gsap.set(activeCrack, { autoAlpha: 0, clipPath: crackStartClip });
					gsap.set(n.vsWrap, { autoAlpha: 0 });
					gsap.set(n.vsInner, { scale: 0.85, rotation: POSTER_TILT_DEG, autoAlpha: 0 });

					if (isMobile) {
						tl.to(n.left, { yPercent: 0, duration: 0.36, ease: "power3.inOut" }, 0)
							.to(n.right, { yPercent: 0, duration: 0.36, ease: "power3.inOut" }, 0);
					} else {
						tl.to(n.left, { xPercent: 0, duration: 0.36, ease: "power3.inOut" }, 0)
							.to(n.right, { xPercent: 0, duration: 0.36, ease: "power3.inOut" }, 0);
					}

					tl.set(activeCrack, { autoAlpha: 1 }, 0.34)
						.to(activeCrack, { clipPath: "inset(0 0 0% 0)", duration: 0.18, ease: "power2.out" }, 0.35)
						.to(n.blueAvatar, { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" }, 0.42)
						.to(n.bluePlate, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, 0.46)
						.set(n.vsWrap, { autoAlpha: 1 }, 0.62)
						.to(n.vsInner, { scale: 1, rotation: POSTER_TILT_DEG, autoAlpha: 1, duration: 0.24, ease: "back.out(1.6)" }, 0.62)
						.to(n.redAvatar, { autoAlpha: 1, y: 0, duration: 0.24, ease: "power2.out" }, 0.82)
						.to(n.redPlate, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, 0.86)
						.to({}, { duration: 0.28 })
						.to([n.vsWrap, activeCrack], { autoAlpha: 0, duration: 0.16, ease: "power2.out" });

					if (isMobile) {
						tl.to(n.left, { yPercent: -102, duration: 0.46, ease: "power3.inOut" }, "-=0.04")
							.to(n.right, { yPercent: 102, duration: 0.46, ease: "power3.inOut" }, "<");
					} else {
						tl.to(n.left, { xPercent: -102, duration: 0.46, ease: "power3.inOut" }, "-=0.04")
							.to(n.right, { xPercent: 102, duration: 0.46, ease: "power3.inOut" }, "<");
					}
				}
			},
		);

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
