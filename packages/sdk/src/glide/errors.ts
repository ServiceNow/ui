/**
 * Normalizes a failed instance write into something a UI can act on.
 *
 * A rejected write arrives two ways, neither carrying a usable message:
 * the default client reports an HTTP failure as
 * `InstanceHttpError("Request failed with status code …")` with the parsed body
 * on `err.response.data`, and some endpoints answer `200` with
 * `status: "failure"` in the body instead — so a successful status is not proof
 * the write happened.
 *
 * {@link toGlideWriteError} collapses both into a {@link GlideWriteError} whose
 * `message` is safe to show a user. The server's `detail` names the business rule
 * and its sys_id, so it is kept for logs but never becomes `message`.
 *
 * A rule that explained itself with `gs.addErrorMessage` lands on
 * `serverMessages`. A data policy's detail is written for users, so it becomes
 * `message`.
 */

import type { ValidationFormMessage } from "../validation/engine";
import { readSessionMessages } from "./messages";

/**
 * What kind of failure this was, for callers that branch on it.
 *
 * @category Form API
 */
export type GlideWriteErrorKind =
	/** A business rule aborted the operation (`setAbortAction` / Abort action). */
	| "business-rule-abort"
	/** The user isn't permitted to write this record or field. */
	| "acl"
	/** The record doesn't exist (or isn't readable). */
	| "not-found"
	/** The server rejected the submitted values. */
	| "validation"
	/** Never reached the server, or the response wasn't understood. */
	| "transport"
	| "unknown";

/** @category Form API */
export type GlideWriteError = {
	kind: GlideWriteErrorKind;
	/**
	 * Safe to render to an end user. Deliberately free of rule names and
	 * sys_ids — see {@link detail} for those.
	 */
	message: string;
	/** The server's raw `detail`, for logs and developer-facing surfaces. */
	detail?: string;
	/** Business rule name, when the failure was an abort and named one. */
	businessRule?: string;
	/** HTTP status, when there was one. */
	status?: number;
	/**
	 * What the rule said for itself, via `gs.addErrorMessage`. Says *why*, where
	 * {@link message} is only our generic fallback.
	 */
	serverMessages?: ValidationFormMessage[];
	/** The original thrown value, never discarded. */
	cause: unknown;
};

/** User-facing default per kind. Kept generic on purpose. */
const MESSAGES: Record<GlideWriteErrorKind, string> = {
	"business-rule-abort": "This change was blocked by a rule on the server.",
	acl: "You don't have permission to make this change.",
	"not-found": "That record no longer exists.",
	validation: "The server rejected this change.",
	transport: "Couldn't reach the server. Check your connection and try again.",
	unknown: "This change couldn't be saved.",
};

/**
 * Matches the abort `detail` and captures the rule's name.
 *
 * The platform formats it as `… aborted by Business Rule '<name>^<sys_id>'.
 * Business Rule Stack:<name>`, so the name runs up to the `^` before the
 * sys_id. `'` is excluded too, which covers the rarer form with no sys_id
 * appended. A rule whose name itself contains `^` would truncate here.
 *
 * This is the one piece of load-bearing string parsing in the module, so it is
 * tested directly against captured instance payloads.
 */
const ABORT_DETAIL = /aborted by Business Rule '([^^']*)/;

/** Matches a data policy rejection, which arrives as a `403` like an ACL denial. */
const DATA_POLICY_DETAIL = /^\s*Data Policy Exception:/i;

/** The policy's own sentence, without the "Data Policy Exception:" prefix and tabs. */
function dataPolicyMessage(detail: string | undefined): string | undefined {
	if (!detail || !DATA_POLICY_DETAIL.test(detail)) return undefined;
	const text = detail
		.replace(DATA_POLICY_DETAIL, "")
		.replace(/\s+/g, " ")
		.trim();
	return text || undefined;
}

/** The messages a rule pushed while refusing the write. */
function readServerMessages(err: unknown): ValidationFormMessage[] {
	if (typeof err !== "object" || err === null) return [];
	const response = (err as { response?: { data?: unknown; body?: unknown } })
		.response;
	for (const candidate of [response?.data, response?.body, err]) {
		const messages = readSessionMessages(candidate);
		if (messages.length > 0) return messages;
	}
	return [];
}

/** Pull the platform's error envelope off whatever was thrown. */
function readBody(err: unknown): { detail?: string; message?: string } {
	if (typeof err !== "object" || err === null) return {};
	const response = (err as { response?: unknown }).response;
	// The default client and axios put the body on `response.data`; `response.body`
	// covers fetch-style clients passed via `instance: { httpClient }`.
	const candidates = [
		typeof response === "object" && response !== null
			? (response as { data?: unknown }).data
			: undefined,
		typeof response === "object" && response !== null
			? (response as { body?: unknown }).body
			: undefined,
		// A `200` body that says `status: "failure"` is handed in directly.
		err,
	];
	for (const candidate of candidates) {
		if (typeof candidate !== "object" || candidate === null) continue;
		const error = (candidate as { error?: unknown }).error;
		if (typeof error === "string") return { detail: error };
		if (typeof error === "object" && error !== null) {
			const { detail, message } = error as {
				detail?: unknown;
				message?: unknown;
			};
			return {
				detail: typeof detail === "string" ? detail : undefined,
				message: typeof message === "string" ? message : undefined,
			};
		}
	}
	return {};
}

/** Error codes for a request that never got a response, as axios names them. */
const TRANSPORT_CODES = new Set([
	"ERR_NETWORK",
	"ECONNABORTED",
	"ETIMEDOUT",
	"ERR_CANCELED",
]);

/**
 * Whether this came from the HTTP client rather than from consumer code.
 *
 * This is what decides whether we're allowed to replace the error's message. A
 * failure we recognize as the transport's gets our curated wording; anything
 * else — most importantly an `Error` a consumer threw from their own `onSubmit`
 * — keeps the message its author wrote, because they know their domain and we
 * don't.
 */
function isHttpClientError(err: unknown): boolean {
	if (typeof err !== "object" || err === null) return false;
	const e = err as {
		name?: unknown;
		code?: unknown;
		response?: unknown;
		isSnHttpError?: unknown;
	};
	if (e.isSnHttpError === true || e.name === "SnHttpError") return true;
	if (typeof e.code === "string" && TRANSPORT_CODES.has(e.code)) return true;
	return typeof e.response === "object" && e.response !== null;
}

/** The message the thrown value carries, if it has a usable one of its own. */
function ownMessage(err: unknown): string | undefined {
	if (typeof err === "string") return err || undefined;
	if (err instanceof Error) return err.message || undefined;
	return undefined;
}

function readStatus(err: unknown): number | undefined {
	if (typeof err !== "object" || err === null) return undefined;
	const response = (err as { response?: { status?: unknown } }).response;
	const status = response?.status ?? (err as { status?: unknown }).status;
	return typeof status === "number" ? status : undefined;
}

/**
 * Classify from the server text first and the HTTP status second: a business
 * rule abort, a data policy rejection and an ACL denial are all `403`, so only
 * the detail tells them apart.
 */
function classify(
	detail: string | undefined,
	status: number | undefined,
	fromHttpClient: boolean,
): GlideWriteErrorKind {
	if (detail && ABORT_DETAIL.test(detail)) return "business-rule-abort";
	if (detail && DATA_POLICY_DETAIL.test(detail)) return "validation";
	const text = detail?.toLowerCase() ?? "";
	// Whole word, not a substring: "oracle", "debacle" and "obstacle" all contain
	// `acl`, and reading one as a permission denial misdirects the user.
	if (/\bacls?\b/.test(text) || text.includes("insufficient rights"))
		return "acl";
	if (status === 401 || status === 403) return "acl";
	if (status === 404) return "not-found";
	if (status === 400 || status === 409 || status === 422) return "validation";
	if (status !== undefined && status >= 500) return "transport";
	if (status === undefined) {
		// The server explained itself without a status — we reached it, so this is
		// a rejection, not a connectivity problem. A 200 whose body says
		// `status: "failure"` arrives this way (see `assertWriteSucceeded`).
		if (detail) return "validation";
		// Nothing but a failed request from the HTTP client: it never landed.
		if (fromHttpClient) return "transport";
		// Something else threw — consumer code, most likely. Claiming a network
		// problem would be a guess, so don't.
		return "unknown";
	}
	return "unknown";
}

/**
 * Turn anything thrown by a write call into a {@link GlideWriteError}. Never
 * throws, and never loses the original value (it's kept on `cause`), so it is
 * safe to call in a `catch` without further guarding.
 *
 * @category Form API
 */
export function toGlideWriteError(err: unknown): GlideWriteError {
	// Already normalized (e.g. rethrown through two layers) — pass it through
	// rather than re-wrapping and losing the classification.
	if (isGlideWriteError(err)) return err;
	// Same, for one that arrives inside its `Error` wrapper. The verdict lives on
	// `.glideError`; re-deriving it from the wrapper would see no envelope and no
	// status, and so downgrade a known abort to `unknown`.
	if (err instanceof GlideWriteFailure) return err.glideError;

	const { detail, message: serverMessage } = readBody(err);
	const status = readStatus(err);
	const fromHttpClient = isHttpClientError(err);
	const kind = classify(detail, status, fromHttpClient);
	const businessRule = detail?.match(ABORT_DETAIL)?.[1]?.trim() || undefined;
	const serverMessages = readServerMessages(err);
	const policyMessage = dataPolicyMessage(detail);

	// `detail` is the specific one ("aborted by Business Rule …"); the envelope's
	// `message` is a generic header ("Operation Failed"). Keep the specific text,
	// and fall back to the generic one only when there's nothing better.
	const rawDetail = detail ?? serverMessage;

	// Substitute our wording only for failures we actually recognized. When
	// something else threw — a consumer's own `onSubmit`, say — its author wrote a
	// message for a reason, and replacing it with "Couldn't reach the server"
	// would be both wrong and less useful.
	const recognized = fromHttpClient || rawDetail !== undefined;
	const message =
		policyMessage ??
		(recognized ? MESSAGES[kind] : (ownMessage(err) ?? MESSAGES[kind]));

	return {
		kind,
		message,
		...(rawDetail ? { detail: rawDetail } : {}),
		...(businessRule ? { businessRule } : {}),
		...(status !== undefined ? { status } : {}),
		...(serverMessages.length > 0 ? { serverMessages } : {}),
		cause: err,
	};
}

/** Whether a value is already a normalized {@link GlideWriteError}. */
function isGlideWriteError(value: unknown): value is GlideWriteError {
	if (typeof value !== "object" || value === null) return false;
	const candidate = value as Partial<GlideWriteError>;
	return (
		typeof candidate.kind === "string" &&
		typeof candidate.message === "string" &&
		"cause" in candidate &&
		candidate.kind in MESSAGES
	);
}

/**
 * An `Error` carrying a normalized {@link GlideWriteError}, so the write helpers
 * can keep throwing `Error` subclasses (callers, React error boundaries and
 * `instanceof Error` checks all keep working) while the structured detail rides
 * along on `.glideError`.
 *
 * `message` is the user-safe text, not the axios string — that alone fixes the
 * reported symptom for any caller that only ever reads `err.message`.
 *
 * @category Form API
 */
export class GlideWriteFailure extends Error {
	readonly glideError: GlideWriteError;

	constructor(glideError: GlideWriteError) {
		super(glideError.message, { cause: glideError.cause });
		this.name = "GlideWriteFailure";
		this.glideError = glideError;
	}
}

/**
 * Normalize and rethrow. Used by the write helpers in `api.ts` so every failed
 * write surfaces the same shape.
 *
 * @category Form API
 */
export function throwGlideWriteError(err: unknown): never {
	// Rethrow an already-wrapped failure as-is, so its original stack survives
	// being forwarded through a caller's catch.
	if (err instanceof GlideWriteFailure) throw err;
	throw new GlideWriteFailure(toGlideWriteError(err));
}
