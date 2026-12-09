const IDLE_MS = 30_000;

/** Time someone is active on a visible page; a gap counts up to `IDLE_MS`. */
export function engagementCounter(now: () => number, visible: () => boolean) {
	let engagedMs = 0;
	let since: number | null = visible() ? now() : null;

	const activity = () => {
		const time = now();
		if (since !== null) engagedMs += Math.min(time - since, IDLE_MS);
		since = visible() ? time : null;
	};

	return {
		activity,
		/** Seconds since the last call, then starts over. */
		take() {
			activity();
			const seconds = Math.round(engagedMs / 1000);
			engagedMs = 0;
			return seconds;
		},
	};
}
