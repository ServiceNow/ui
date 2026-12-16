import { describe, expect, it } from "vitest";
import {
	GlideWriteFailure,
	throwGlideWriteError,
	toGlideWriteError,
} from "./errors";

/**
 * Bodies captured verbatim from a live instance. The abort text is the whole
 * reason this module exists, so the fixtures are the real thing rather than a
 * paraphrase.
 */
const ABORT_UPDATE = {
	error: {
		detail:
			"Operation against file 'incident' was aborted by Business Rule 'Incident Probe — block save^c81083e4ffa6831043f5ffffffffffd2'. Business Rule Stack:Incident Probe — block save",
		message: "Operation Failed",
	},
	status: "failure",
};
const ABORT_DELETE = {
	error: {
		detail:
			"Operation against file 'incident' was aborted by Business Rule 'Incident Probe — block delete^033b2e73ffa60310565affffffffffe0'. Business Rule Stack:Incident Probe — block delete",
		message: "Operation Failed",
	},
	status: "failure",
};
const ABORT_SYS_USER = {
	error: {
		detail:
			"Operation against file 'sys_user' was aborted by Business Rule 'test user br - b4^62826bf03710200044e0bfc8bcbe5df1'. Business Rule Stack:test user br - b4",
		message: "Operation Failed",
	},
	status: "failure",
};

/**
 * How `sn-http-request` presents a failure: a generic `message`, with the parsed
 * body on `response.data` (SnHttpError.js `createRequestFailedError`).
 */
function snHttpError(status: number, body: unknown): Error {
	const err = new Error(`Request failed with status code ${status}`);
	Object.assign(err, { name: "SnHttpError", response: { status, data: body } });
	return err;
}

describe("toGlideWriteError — business rule aborts", () => {
	it("classifies an aborted update and names the rule", () => {
		const result = toGlideWriteError(snHttpError(403, ABORT_UPDATE));
		expect(result.kind).toBe("business-rule-abort");
		expect(result.businessRule).toBe("Incident Probe — block save");
		expect(result.status).toBe(403);
	});

	it("does not leak the rule name or sys_id into the user-facing message", () => {
		const { message } = toGlideWriteError(snHttpError(403, ABORT_UPDATE));
		expect(message).toBe("This change was blocked by a rule on the server.");
		expect(message).not.toContain("Incident Probe");
		expect(message).not.toContain("c81083e4");
		expect(message).not.toContain("Business Rule");
	});

	it("keeps the raw server detail for developer surfaces", () => {
		const { detail } = toGlideWriteError(snHttpError(403, ABORT_UPDATE));
		expect(detail).toBe(ABORT_UPDATE.error.detail);
	});

	it("handles an aborted delete the same way as an update", () => {
		const result = toGlideWriteError(snHttpError(403, ABORT_DELETE));
		expect(result.kind).toBe("business-rule-abort");
		expect(result.businessRule).toBe("Incident Probe — block delete");
	});

	it("stops the rule name at the sys_id separator", () => {
		// `test user br - b4^62826bf0…` — the name must not swallow the sys_id.
		const result = toGlideWriteError(snHttpError(403, ABORT_SYS_USER));
		expect(result.businessRule).toBe("test user br - b4");
	});

	it("still classifies an abort whose detail carries no sys_id", () => {
		const result = toGlideWriteError(
			snHttpError(403, {
				error: { detail: "was aborted by Business Rule 'Plain Name'." },
			}),
		);
		expect(result.kind).toBe("business-rule-abort");
		expect(result.businessRule).toBe("Plain Name");
	});

	it("prefers an abort classification over the 403-means-ACL fallback", () => {
		// Both an abort and an ACL denial come back as 403, so only the detail
		// distinguishes them.
		expect(toGlideWriteError(snHttpError(403, ABORT_UPDATE)).kind).toBe(
			"business-rule-abort",
		);
		expect(
			toGlideWriteError(
				snHttpError(403, {
					error: { detail: "Insufficient rights to write to incident" },
				}),
			).kind,
		).toBe("acl");
	});
});

/** A data policy rejection, captured from a live instance. */
const DATA_POLICY_MANDATORY = {
	error: {
		detail:
			"Data Policy Exception: \n\tThe following fields are mandatory: Resolution code, Resolution notes",
		message: "Operation Failed",
	},
	status: "failure",
};

describe("toGlideWriteError — data policy rejections", () => {
	it("classifies a 403 data policy rejection as validation, not acl", () => {
		expect(
			toGlideWriteError(snHttpError(403, DATA_POLICY_MANDATORY)).kind,
		).toBe("validation");
	});

	it("shows the policy's own sentence as the message", () => {
		expect(
			toGlideWriteError(snHttpError(403, DATA_POLICY_MANDATORY)).message,
		).toBe(
			"The following fields are mandatory: Resolution code, Resolution notes",
		);
	});

	it("keeps the raw detail", () => {
		expect(
			toGlideWriteError(snHttpError(403, DATA_POLICY_MANDATORY)).detail,
		).toBe(DATA_POLICY_MANDATORY.error.detail);
	});

	it("falls back to the generic validation message when the policy says nothing", () => {
		const result = toGlideWriteError(
			snHttpError(403, { error: { detail: "Data Policy Exception: " } }),
		);
		expect(result.kind).toBe("validation");
		expect(result.message).toBe("The server rejected this change.");
	});
});

describe("toGlideWriteError — other failures", () => {
	it("classifies an ACL denial with no useful detail from the status", () => {
		const result = toGlideWriteError(snHttpError(403, { error: {} }));
		expect(result.kind).toBe("acl");
		expect(result.message).toBe(
			"You don't have permission to make this change.",
		);
	});

	it("reads ACL wording in the detail, singular or plural", () => {
		for (const detail of ["ACL validation failed", "Read ACLs prevent this"]) {
			expect(
				toGlideWriteError(snHttpError(400, { error: { detail } })).kind,
			).toBe("acl");
		}
	});

	/**
	 * The 400 here classifies as `validation` on its own, so an `acl` verdict
	 * could only have come from the detail text.
	 */
	it("does not read a permission denial out of words that merely contain 'acl'", () => {
		for (const detail of [
			"Oracle datasource unavailable",
			"The upgrade was a debacle",
			"An obstacle prevented the write",
		]) {
			expect(
				toGlideWriteError(snHttpError(400, { error: { detail } })).kind,
			).toBe("validation");
		}
	});

	it("classifies a missing record", () => {
		expect(
			toGlideWriteError(
				snHttpError(404, { error: { detail: "No Record found" } }),
			).kind,
		).toBe("not-found");
	});

	it("classifies a rejected payload", () => {
		expect(
			toGlideWriteError(
				snHttpError(400, {
					error: { detail: "Invalid value for field state" },
				}),
			).kind,
		).toBe("validation");
	});

	it("falls back to unknown for a status it has no rule for", () => {
		// The exhaustiveness default: a status that isn't an auth, missing-record,
		// bad-payload or server-fault code, and no server text to go on.
		const result = toGlideWriteError(snHttpError(418, {}));
		expect(result.kind).toBe("unknown");
		expect(result.message).toBe("This change couldn't be saved.");
	});

	it("classifies a server fault as transport", () => {
		expect(toGlideWriteError(snHttpError(500, {})).kind).toBe("transport");
	});

	it("classifies a request that never got a response as transport", () => {
		// sn-http-request marks these with its own name/code, which is what lets us
		// tell a dead connection apart from an error some other code threw.
		const err = Object.assign(new Error("Network Error"), {
			name: "SnHttpError",
			code: "ERR_NETWORK",
		});
		const result = toGlideWriteError(err);
		expect(result.kind).toBe("transport");
		expect(result.message).toBe(
			"Couldn't reach the server. Check your connection and try again.",
		);
		expect(result.status).toBeUndefined();
	});
});

describe("toGlideWriteError — envelope shapes", () => {
	it("reads a body parked on response.body (fetch-style client)", () => {
		const err = Object.assign(new Error("boom"), {
			response: { status: 403, body: ABORT_UPDATE },
		});
		expect(toGlideWriteError(err).kind).toBe("business-rule-abort");
	});

	it("reads a bare envelope handed in directly (a 200 saying failure)", () => {
		// Some endpoints answer 200 with `status: "failure"` in the body, so the
		// envelope arrives without a `response` wrapper at all.
		const result = toGlideWriteError(ABORT_UPDATE);
		expect(result.kind).toBe("business-rule-abort");
		expect(result.businessRule).toBe("Incident Probe — block save");
		expect(result.status).toBeUndefined();
	});

	it("accepts a string `error` instead of an object", () => {
		const result = toGlideWriteError(
			snHttpError(403, { error: "aborted by Business Rule 'Stringy'" }),
		);
		expect(result.kind).toBe("business-rule-abort");
		expect(result.businessRule).toBe("Stringy");
	});

	it("falls back to the envelope's generic message when there's no detail", () => {
		const result = toGlideWriteError(
			snHttpError(400, { error: { message: "Operation Failed" } }),
		);
		expect(result.detail).toBe("Operation Failed");
	});

	it("survives an SnHttpError whose body could not be parsed", () => {
		// SnHttpError swallows parse failures, leaving `data` as the raw string.
		const err = Object.assign(
			new Error("Request failed with status code 502"),
			{
				response: { status: 502, data: "<html>gateway</html>" },
			},
		);
		const result = toGlideWriteError(err);
		expect(result.kind).toBe("transport");
		expect(result.detail).toBeUndefined();
	});

	it("never throws on a non-Error throw", () => {
		for (const thrown of [null, undefined, 42, []]) {
			const result = toGlideWriteError(thrown);
			expect(result.kind).toBe("unknown");
			expect(result.cause).toBe(thrown);
		}
	});

	/**
	 * An error we don't recognize came from somebody else's code — most often a
	 * consumer's own `onSubmit`. Replacing their wording with ours would both
	 * mislead ("couldn't reach the server" when the server was never involved) and
	 * throw away the only useful thing about the error.
	 */
	it("keeps the message of an error it doesn't recognize", () => {
		const result = toGlideWriteError(new Error("Username already taken"));
		expect(result.kind).toBe("unknown");
		expect(result.message).toBe("Username already taken");
	});

	it("keeps a thrown string as the message", () => {
		expect(toGlideWriteError("plain string error").message).toBe(
			"plain string error",
		);
	});

	it("still overrides the message once it recognizes a platform envelope", () => {
		// The whole point: sn-http-request's own wording is useless, so a
		// recognized failure gets ours even though the Error has a message.
		const result = toGlideWriteError(
			Object.assign(new Error("Request failed with status code 403"), {
				name: "SnHttpError",
				response: { status: 403, data: ABORT_UPDATE },
			}),
		);
		expect(result.message).toBe(
			"This change was blocked by a rule on the server.",
		);
	});

	it("keeps the original thrown value on cause", () => {
		const err = snHttpError(403, ABORT_UPDATE);
		expect(toGlideWriteError(err).cause).toBe(err);
	});

	it("is idempotent — re-normalizing keeps the classification", () => {
		const once = toGlideWriteError(snHttpError(403, ABORT_UPDATE));
		const twice = toGlideWriteError(once);
		expect(twice).toBe(once);
	});

	it("unwraps a failure that arrives inside its Error wrapper", () => {
		// Otherwise the wrapper looks like a bare Error — no envelope, no status —
		// and a known abort would be reclassified as `unknown`.
		const once = toGlideWriteError(snHttpError(403, ABORT_UPDATE));
		expect(toGlideWriteError(new GlideWriteFailure(once))).toBe(once);
	});
});

describe("GlideWriteFailure", () => {
	it("is an Error whose message is the user-safe text, not the axios string", () => {
		const original = snHttpError(403, ABORT_UPDATE);
		let caught: unknown;
		try {
			throwGlideWriteError(original);
		} catch (e) {
			caught = e;
		}
		expect(caught).toBeInstanceOf(Error);
		expect(caught).toBeInstanceOf(GlideWriteFailure);
		expect((caught as Error).message).toBe(
			"This change was blocked by a rule on the server.",
		);
		expect((caught as Error).message).not.toContain("403");
	});

	it("rethrows an already-wrapped failure unchanged, preserving its stack", () => {
		const original = new GlideWriteFailure(
			toGlideWriteError(snHttpError(403, ABORT_UPDATE)),
		);
		let caught: unknown;
		try {
			throwGlideWriteError(original);
		} catch (e) {
			caught = e;
		}
		expect(caught).toBe(original);
	});

	it("carries the structured error and the original cause", () => {
		const original = snHttpError(403, ABORT_UPDATE);
		const failure = new GlideWriteFailure(toGlideWriteError(original));
		expect(failure.glideError.kind).toBe("business-rule-abort");
		expect(failure.glideError.businessRule).toBe("Incident Probe — block save");
		expect(failure.cause).toBe(original);
	});
});

describe("toGlideWriteError — from a caught value", () => {
	it("unwraps a GlideWriteFailure without re-parsing", () => {
		const normalized = toGlideWriteError(snHttpError(403, ABORT_UPDATE));
		expect(toGlideWriteError(new GlideWriteFailure(normalized))).toBe(
			normalized,
		);
	});

	it("normalizes an unrecognized error while keeping its message", () => {
		const result = toGlideWriteError(new Error("something else broke"));
		expect(result.kind).toBe("unknown");
		expect(result.message).toBe("something else broke");
	});
});
