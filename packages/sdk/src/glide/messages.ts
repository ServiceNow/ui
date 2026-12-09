/**
 * The `session` envelope a write response carries when
 * {@link SESSION_MESSAGE_HEADERS} asked for it — what the business rules that
 * ran said for themselves.
 *
 * Text is taken as written. A surface that renders it as HTML should map it
 * through {@link stripMessageHtml} first.
 */

import { decodeHTML } from "entities";
import type { ValidationFormMessage } from "../validation/engine";

/**
 * Ask for the messages a rule pushed with `gs.addInfoMessage`. Spread into a
 * write request's headers.
 *
 * Reading them *drains* the session's buckets, so only one request per save may
 * ask — a second reader gets an empty list. Hence writes only, never loads.
 *
 * @internal Transport-level header constant.
 */
export const SESSION_MESSAGE_HEADERS = {
	"X-WantSessionNotificationMessages": "true",
} as const;

/**
 * The platform sends `"info"` / `"warning"` / `"error"`, mapped here onto our
 * own {@link ValidationFormMessage.level} vocabulary (`"neutral"` / `"caution"`
 * / `"negative"`) so a form renders server and client messages through one
 * set of styles. Defaults to `"neutral"` when a producer omits the level, or
 * sends something we don't recognize — the message text is still worth
 * showing.
 *
 * @category Form API
 */
export function toMessageLevel(
	level: string | undefined,
): ValidationFormMessage["level"] {
	const normalized = (level ?? "").trim().toLowerCase();
	if (normalized === "error") return "negative";
	if (normalized === "warning") return "caution";
	return "neutral";
}

/**
 * Reduce an HTML fragment to its text content, for a surface that renders these
 * messages as text. Both channels can carry markup: a scope conflict names the
 * application as a link, and a rule may pass markup to `gs.addInfoMessage`.
 *
 * Lossy: an encoded `&lt;d&gt;` decodes to `<d>` and is then stripped as a tag.
 *
 * @category Form API
 */
export function stripMessageHtml(html: string): string {
	return decodeHTML(html)
		.replace(NON_TEXT, "<hr>")
		.replace(
			TAG_RUN,
			(run, before, tags, after, offset: number, all: string) => {
				// At either end of the text or of a line, a tag leaves nothing behind.
				const atEdge =
					offset === 0 || /^\n?$/.test(all.charAt(offset + run.length));
				if (atEdge) return "";
				const separates =
					before !== "" ||
					after !== "" ||
					[...tags.matchAll(TAG_NAME)].some(
						([, name]) => !INLINE_TAGS.has(name.toLowerCase()),
					);
				return separates ? " " : "";
			},
		)
		.replace(/\n[ \t]+/g, "\n")
		.trim();
}

/**
 * Tags whose text runs into its neighbours when rendered (`x<b>y</b>` reads
 * "xy"). Any other tag, such as `<br>`, `<p>` or `<li>`, separates words.
 */
const INLINE_TAGS = new Set([
	"a",
	"abbr",
	"b",
	"bdi",
	"bdo",
	"cite",
	"code",
	"data",
	"dfn",
	"em",
	"font",
	"i",
	"img",
	"kbd",
	"mark",
	"q",
	"s",
	"samp",
	"small",
	"span",
	"strong",
	"sub",
	"sup",
	"time",
	"u",
	"var",
	"wbr",
]);

/** `<script>` and `<style>` with their content, and comments: none of it is text. */
const NON_TEXT = /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->/gi;

/**
 * A run of tags with the spaces or tabs on either side. A tag starts `<name` or
 * `</name`, so a bare `<` in prose ("< 1000") stays. A tag left open runs to the
 * end of the text.
 */
const TAG_RUN = /([ \t]*)((?:<\/?[a-z][^<>]*(?:>|$))+)([ \t]*)/gi;

const TAG_NAME = /<\/?([a-z][a-z0-9-]*)/gi;

/**
 * Default `stripMarkup`: server text may carry markup unless opted out.
 *
 * @category Form API
 */
export const STRIP_MARKUP_DEFAULT = true;

/**
 * One entry in the response's `session.notifications` array. Not every entry is
 * a message: the platform also puts client-facing control signals here, which
 * carry `notification_type` / `notification_attributes` and no `text`.
 */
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
		const raw = typeof text === "string" ? text : "";
		const message = raw.trim();
		// Requiring text is also what filters the control signals that share this
		// array — a `session_change` ping has attributes and no text, and is for
		// the client, not the user.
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
 *
 * @category Form API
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
