import type { CaptureResult } from "posthog-js";

const KEY = "ui-docs-dev-events";
const MAX = 300;
export const DEV_PAGE = "/dev/analytics";
// PostHog's own properties are hidden, except these.
const KEEP = new Set([
	"$prev_pageview_pathname",
	"$prev_pageview_duration",
	"$prev_pageview_max_scroll_percentage",
	"$event_type",
	"$el_text",
]);
const HIDE = new Set(["token", "distinct_id"]);

export type DevEvent = {
	id: string;
	time: number;
	event: string;
	path: string;
	properties: Record<string, unknown>;
};

/** Null for events from the dev page itself. */
export function toDevEvent(
	event: CaptureResult,
	time: number,
): DevEvent | null {
	const path = String(event.properties.$pathname ?? "");
	if (path.replace(/\/$/, "").endsWith(DEV_PAGE)) return null;
	const properties = Object.fromEntries(
		Object.entries(event.properties).filter(([key]) =>
			key.startsWith("$") ? KEEP.has(key) : !HIDE.has(key),
		),
	);
	return { id: event.uuid, time, event: event.event, path, properties };
}

export function recordDevEvent(event: CaptureResult) {
	const entry = toDevEvent(event, Date.now());
	if (entry) write([entry, ...JSON.parse(devEventsSnapshot())].slice(0, MAX));
	return event;
}

export const clearDevEvents = () => write([]);

export const devEventsSnapshot = () => localStorage.getItem(KEY) ?? "[]";

/** Fires for changes in this tab and, through `storage`, in other tabs. */
export function subscribeDevEvents(onChange: () => void) {
	const onStorage = (event: StorageEvent) => {
		if (event.key === KEY) onChange();
	};
	window.addEventListener("storage", onStorage);
	window.addEventListener(KEY, onChange);
	return () => {
		window.removeEventListener("storage", onStorage);
		window.removeEventListener(KEY, onChange);
	};
}

function write(events: DevEvent[]) {
	localStorage.setItem(KEY, JSON.stringify(events));
	window.dispatchEvent(new Event(KEY));
}
