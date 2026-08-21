/**
 * Server-authored message text, normalized for display. Shared by the form load
 * (`toFormMessages`) and the write path, which reads the `session` envelope a
 * response carries when {@link SESSION_MESSAGE_HEADERS} asked for it.
 */

import type { ValidationFormMessage } from "../validation/engine";

/**
 * Ask for the messages a rule pushed with `gs.addInfoMessage`. Spread into a
 * write request's headers.
 *
 * Reading them *drains* the session's buckets, so only one request per save may
 * ask — a second reader gets an empty list. Hence writes only, never loads.
 */
export const SESSION_MESSAGE_HEADERS = {
	"X-WantSessionNotificationMessages": "true",
} as const;

/**
 * The platform sends `"info"` / `"warning"` / `"error"`, defaulting to `"info"`
 * when a producer omits the level. Anything else (or nothing) is treated as
 * informational rather than dropped — the message text is still worth showing.
 */
export function toMessageLevel(
	level: string | undefined,
): ValidationFormMessage["level"] {
	const normalized = (level ?? "").trim().toLowerCase();
	return normalized === "error" || normalized === "warning"
		? normalized
		: "info";
}

/** Named entities the platform's message templates actually emit. */
const ENTITIES: Record<string, string> = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: '"',
	apos: "'",
	nbsp: " ",
};

/**
 * Server messages arrive as HTML fragments — scope-conflict messages link the
 * application, and a rule may pass markup to `gs.addInfoMessage`. Adapters
 * render message text as text, so reduce it to its text content: the wording
 * survives, the link does not (following it needs a platform navigation host we
 * don't have).
 */
export function toPlainText(html: string): string {
	return html
		.replace(/<[^>]*>/g, "")
		.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
			const lower = entity.toLowerCase();
			if (lower.startsWith("#")) {
				const code = lower.startsWith("#x")
					? Number.parseInt(lower.slice(2), 16)
					: Number.parseInt(lower.slice(1), 10);
				// Past Unicode's last codepoint `fromCodePoint` throws, and this runs
				// on the form-load path — a malformed entity would take out the whole
				// render. Leave it as written instead.
				return Number.isNaN(code) || code > 0x10ffff
					? match
					: String.fromCodePoint(code);
			}
			return ENTITIES[lower] ?? match;
		})
		.replace(/\s+/g, " ")
		.trim();
}

/** One entry in the response's `session.notifications` array. */
type SessionNotification = {
	/** The message bucket — `"info"`, `"error"`, … — used as the level. */
	type?: unknown;
	text?: unknown;
	/** Structured UI notifications only, never `gs.add*Message`. */
	childNotifications?: unknown;
};

function collect(
	notifications: unknown,
	into: ValidationFormMessage[],
): ValidationFormMessage[] {
	if (!Array.isArray(notifications)) return into;
	for (const entry of notifications) {
		if (typeof entry !== "object" || entry === null) continue;
		const { type, text, childNotifications } = entry as SessionNotification;
		const message = toPlainText(typeof text === "string" ? text : "");
		if (message)
			into.push({
				message,
				level: toMessageLevel(typeof type === "string" ? type : undefined),
			});
		// Children hold detail the parent's text doesn't repeat.
		collect(childNotifications, into);
	}
	return into;
}

/**
 * Read the session notifications off a write response, or off the error body of
 * one that failed — same place either way. Anything unrecognized yields `[]`:
 * these messages must never fail the write that carried them.
 */
export function readSessionMessages(payload: unknown): ValidationFormMessage[] {
	if (typeof payload !== "object" || payload === null) return [];
	const session = (payload as { session?: unknown }).session;
	if (typeof session !== "object" || session === null) return [];
	return collect(
		(session as { notifications?: unknown }).notifications,
		[] as ValidationFormMessage[],
	);
}
