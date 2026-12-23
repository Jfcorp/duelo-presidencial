type CaptureProps = Record<string, string | number | boolean | null | undefined>;

type LogLevel = "info" | "warn" | "error";

/**
 * Send a structured log record to PostHog Logs through posthog.logger.
 * Only lines emitted via this helper are exported; the app's console output is not.
 * No-ops safely if PostHog (or its logger) is not loaded yet.
 */
export function logToPostHog(level: LogLevel, message: string, attributes?: CaptureProps): void {
	try {
		const ph = (window as unknown as {
			posthog?: { logger?: Partial<Record<LogLevel, (m: string, a?: CaptureProps) => void>> };
		}).posthog;
		ph?.logger?.[level]?.(message, attributes);
	} catch {
		// logging must never break the app
	}
}

/**
 * Capture a PostHog event through the global snippet installed by
 * src/components/posthog.astro. No-ops safely if PostHog is not loaded.
 */
export function track(event: string, properties?: CaptureProps): void {
	try {
		const ph = (window as unknown as { posthog?: { capture?: (e: string, p?: CaptureProps) => void } }).posthog;
		ph?.capture?.(event, properties);
	} catch {
		// analytics must never break the app
	}
}
