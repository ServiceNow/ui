/**
 * Write-path behaviour: how a rejected or rule-altered write reaches callers.
 *
 * Every server body here was captured verbatim from a live instance driving the
 * business rules in `examples/react/incident-manager-app`. Kept separate from
 * `api.test.ts` (which covers request shaping) because these assert failure
 * semantics.
 */
import { describe, expect, it } from "vitest";
import {
	deleteRecord,
	insertRecord,
	isJournalInternalType,
	type SnHttpClient,
	saveRecord,
	updateRecord,
} from "./api";
import { GlideWriteFailure } from "./errors";

/** A client that resolves with `body`, axios-style (`{ data: body }`). */
function okClient(body: unknown): {
	client: SnHttpClient;
	calls: { url: string; method: string; opts: unknown }[];
} {
	const calls: { url: string; method: string; opts: unknown }[] = [];
	const client: SnHttpClient = {
		request: async (url, method, opts) => {
			calls.push({ url, method, opts });
			return { data: body };
		},
	};
	return { client, calls };
}

/** A client that rejects the way `sn-http-request` does on an HTTP error. */
function failingClient(status: number, body: unknown): SnHttpClient {
	return {
		request: async () => {
			const err = new Error(`Request failed with status code ${status}`);
			Object.assign(err, {
				name: "SnHttpError",
				response: { status, data: body },
			});
			throw err;
		},
	};
}

/**
 * Await a write that is expected to reject, and hand back the normalized
 * failure. Fails loudly if the call resolves, so a test can't silently pass by
 * asserting nothing.
 */
async function expectFailure(
	promise: Promise<unknown>,
): Promise<GlideWriteFailure> {
	const err = await promise.then(
		() => {
			throw new Error("expected the write to reject, but it resolved");
		},
		(e: unknown) => e,
	);
	expect(err).toBeInstanceOf(GlideWriteFailure);
	return err as GlideWriteFailure;
}

/** The 403 envelope a business rule abort produces, for any of the three verbs. */
const ABORT_BODY = {
	error: {
		detail:
			"Operation against file 'incident' was aborted by Business Rule 'Incident Probe — block save^c81083e4ffa6831043f5ffffffffffd2'. Business Rule Stack:Incident Probe — block save",
		message: "Operation Failed",
	},
	status: "failure",
};

describe("single-record writes — a business rule abort", () => {
	/**
	 * The reported bug: the abort reached the form as sn-http-request's generic
	 * status string, so the user saw "Request failed with status code 403".
	 */
	it("no longer surfaces the raw status string as the message", async () => {
		const client = failingClient(403, ABORT_BODY);
		await expect(
			updateRecord({
				table: "incident",
				sysId: "abc",
				payload: { x: 1 },
				instance: { httpClient: client },
			}),
		).rejects.toThrow("This change was blocked by a rule on the server.");
	});

	it("throws a GlideWriteFailure carrying the rule name and raw detail", async () => {
		const client = failingClient(403, ABORT_BODY);
		const err = await expectFailure(
			updateRecord({
				table: "incident",
				sysId: "abc",
				payload: {},
				instance: { httpClient: client },
			}),
		);
		expect(err.glideError.kind).toBe("business-rule-abort");
		expect(err.glideError.businessRule).toBe("Incident Probe — block save");
		expect(err.glideError.detail).toBe(ABORT_BODY.error.detail);
		expect(err.glideError.status).toBe(403);
	});

	it("is still an Error, so existing callers keep working", async () => {
		const client = failingClient(403, ABORT_BODY);
		expect(
			await expectFailure(
				updateRecord({
					table: "incident",
					sysId: "abc",
					payload: {},
					instance: { httpClient: client },
				}),
			),
		).toBeInstanceOf(Error);
	});

	it("applies to insert and delete too", async () => {
		const client1 = failingClient(403, ABORT_BODY);
		await expect(
			insertRecord({
				table: "incident",
				payload: {},
				instance: { httpClient: client1 },
			}),
		).rejects.toThrow("This change was blocked by a rule on the server.");
		const client2 = failingClient(403, ABORT_BODY);
		await expect(
			deleteRecord({
				table: "incident",
				sysId: "abc",
				instance: { httpClient: client2 },
			}),
		).rejects.toThrow("This change was blocked by a rule on the server.");
	});

	it("rejects a 200 whose body still reports failure", async () => {
		// Status alone is not proof the record changed.
		const { client } = okClient({
			status: "failure",
			error: { detail: "Operation Failed" },
		});
		await expect(
			updateRecord({
				table: "incident",
				sysId: "abc",
				payload: {},
				instance: { httpClient: client },
			}),
		).rejects.toBeInstanceOf(GlideWriteFailure);
	});

	/**
	 * The 200-with-failure path throws inside the `try`, so the surrounding
	 * `catch` forwards a failure that is already normalized. Re-deriving the
	 * verdict from the wrapper would find no envelope and no status, and downgrade
	 * a known abort to `unknown` — losing the reason the user is shown.
	 */
	it("keeps the verdict when a 200-with-failure is forwarded through the catch", async () => {
		const { client } = okClient(ABORT_BODY);
		const err = await expectFailure(
			updateRecord({
				table: "incident",
				sysId: "abc",
				payload: {},
				instance: { httpClient: client },
			}),
		);
		expect(err.glideError.kind).toBe("business-rule-abort");
		expect(err.glideError.businessRule).toBe("Incident Probe — block save");
		expect(err.glideError.detail).toBe(ABORT_BODY.error.detail);
		expect(err.message).toBe(
			"This change was blocked by a rule on the server.",
		);
		// `cause` must stay the server envelope, not our own wrapper.
		expect(err.glideError.cause).not.toBeInstanceOf(GlideWriteFailure);
	});

	it("leaves a successful write untouched", async () => {
		// A before-rule's recalculated values ride back in `result`, so a caller
		// can adopt them without a re-read.
		const { client } = okClient({
			result: { sys_id: "abc", impact: "1", description: "by rule" },
		});
		const { record } = await updateRecord({
			table: "incident",
			sysId: "abc",
			payload: {},
			instance: { httpClient: client },
		});
		expect(record.impact).toBe("1");
	});

	it("does not double-wrap a normalized failure", async () => {
		const client = failingClient(403, ABORT_BODY);
		const err = await expectFailure(
			updateRecord({
				table: "incident",
				sysId: "abc",
				payload: {},
				instance: { httpClient: client },
			}),
		);
		expect(err.glideError.cause).not.toBeInstanceOf(GlideWriteFailure);
	});
});

describe("write format options", () => {
	it("sends no query params unless inputDisplayValue is set", async () => {
		const { client, calls } = okClient({ result: {} });
		await updateRecord({
			table: "incident",
			sysId: "abc",
			payload: { x: 1 },
			instance: { httpClient: client },
		});
		await insertRecord({
			table: "incident",
			payload: { x: 1 },
			instance: { httpClient: client },
		});
		for (const call of calls) expect(call.opts).not.toHaveProperty("params");
	});

	it("asks the server to read and echo display values", async () => {
		const { client, calls } = okClient({ result: { sys_id: "new1" } });
		const instance = { httpClient: client };
		await updateRecord({
			table: "incident",
			sysId: "abc",
			payload: {},
			inputDisplayValue: true,
			instance,
		});
		await insertRecord({
			table: "incident",
			payload: {},
			inputDisplayValue: true,
			instance,
		});
		for (const call of calls)
			expect(call.opts).toMatchObject({
				params: {
					sysparm_input_display_value: "true",
					sysparm_display_value: "all",
				},
			});
	});

	it("returns the inserted sys_id as a string when display values are echoed", async () => {
		const { client } = okClient({
			result: { sys_id: { value: "new1", display_value: "new1" } },
		});
		const { record } = await insertRecord({
			table: "incident",
			payload: {},
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(record.sys_id).toBe("new1");
	});

	it("passes the option through saveRecord", async () => {
		const { client, calls } = okClient({ result: {} });
		await saveRecord({
			table: "incident",
			sysId: "abc",
			payload: { x: 1 },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(calls[0].opts).toMatchObject({
			params: { sysparm_input_display_value: "true" },
		});
	});

	it("matches a date-time against the echoed display_value", async () => {
		const { client } = okClient({
			result: {
				resolved_at: {
					value: "2025-10-15 12:17:27",
					display_value: "2025-10-15 05:17:27",
				},
			},
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "abc",
			payload: { resolved_at: "2025-10-15 05:17:27" },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	it("still reports a value a rule replaced", async () => {
		const { client } = okClient({
			result: {
				resolved_at: {
					value: "2025-10-16 12:00:00",
					display_value: "2025-10-16 05:00:00",
				},
			},
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "abc",
			payload: { resolved_at: "2025-10-15 05:17:27" },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0]?.field).toBe("resolved_at");
	});

	it("reports a date-time whose raw UTC value matches but display value doesn't", async () => {
		const { client } = okClient({
			result: {
				resolved_at: {
					value: "2025-10-15 05:17:27",
					display_value: "2025-10-14 22:17:27",
				},
			},
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "abc",
			payload: { resolved_at: "2025-10-15 05:17:27" },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
	});

	it("matches a time against the echoed display_value", async () => {
		const { client } = okClient({
			result: {
				start_time: {
					value: "1970-01-01 02:15:30",
					display_value: "02:15:30",
				},
			},
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "abc",
			payload: { start_time: "02:15:30" },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
	});

	it("still compares references by sys_id", async () => {
		const { client } = okClient({
			result: { caller_id: { value: "u1", display_value: "Abel Tuter" } },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "abc",
			payload: { caller_id: "u1" },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
	});
});

describe("saveRecord", () => {
	it("inserts when the sys_id is a new-record sentinel", async () => {
		for (const sysId of ["", "-1"]) {
			const { client, calls } = okClient({ result: { sys_id: "new1" } });
			const result = await saveRecord({
				table: "incident",
				sysId,
				payload: { x: 1 },
				instance: { httpClient: client },
			});
			expect(calls[0].method).toBe("POST");
			expect(result.sysId).toBe("new1");
			expect(result.status).toBe("success");
		}
	});

	/**
	 * A before rule fires on insert as well as update (the `BR_MUTATE` probe is
	 * armed on both), and the POST echoes the created record the same way — so a
	 * create that didn't keep what was typed has to report itself too, not ride
	 * out as a clean save on the strength of its status.
	 */
	it("reports partial when a rule replaced a value on insert", async () => {
		const { client } = okClient({
			result: { sys_id: "new1", description: "rewritten by a rule" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "-1",
			payload: { description: "mine" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.sysId).toBe("new1");
		expect(result.fieldErrors).toEqual([
			{
				field: "description",
				message: "The server saved a different value.",
				value: "rewritten by a rule",
				submitted: "mine",
			},
		]);
		expect(result.serverValues.description).toBe("rewritten by a rule");
	});

	it("applies ignoreFields and baseline to an insert as well", async () => {
		const { client } = okClient({
			result: { sys_id: "new1", work_notes: "", priority: "1" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "-1",
			payload: { work_notes: "typed", priority: "4" },
			// `priority` is the blank form's default, untouched by the user, so the
			// rule deriving it is not discarded input.
			ignoreFields: ["work_notes"],
			baseline: { priority: "4" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	it("treats an insert with no echoed record as saved", async () => {
		const { client } = okClient({});
		const result = await saveRecord({
			table: "incident",
			sysId: "-1",
			payload: { description: "mine" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
		expect(result.sysId).toBeUndefined();
	});

	it("PUTs the single-record endpoint for an update", async () => {
		const { client, calls } = okClient({ result: { sys_id: "a", state: "2" } });
		await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { state: "2" },
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/ui/glideRecord/incident/a");
		expect(calls[0].method).toBe("PUT");
	});

	it("reports success when the server kept what it was sent", async () => {
		const { client } = okClient({
			result: { sys_id: "a", state: "2", description: "mine" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: {
				state: "2",
				description: "mine",
			},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
		expect(result.serverValues).toEqual({});
	});

	/**
	 * The case the app got wrong: HTTP 200 while a before rule threw away what
	 * the user typed. The echoed record is the only thing that reveals it.
	 */
	it("reports partial when a rule replaced a submitted value", async () => {
		const { client } = okClient({
			result: { sys_id: "a", description: "rewritten by a rule" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { description: "mine" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors).toEqual([
			{
				field: "description",
				message: "The server saved a different value.",
				value: "rewritten by a rule",
				submitted: "mine",
			},
		]);
		expect(result.serverValues.description).toBe("rewritten by a rule");
	});

	it("compares loosely, since the server answers in strings", async () => {
		// Submitting a number or a boolean must not read as a replaced value.
		const { client } = okClient({
			result: { sys_id: "a", impact: "3", active: "true", urgency: "" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: {
				impact: 3,
				active: true,
				urgency: null,
			},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	/**
	 * A numeric column answers in its own format, so the reformat must not read as
	 * a rule discarding what the user typed.
	 */
	it("treats a numeric reformat as the same value", async () => {
		const { client } = okClient({
			result: { sys_id: "a", cost: "1.0", price: "100.00", severity: "3" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: {
				cost: "1",
				price: "100",
				severity: 3,
			},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	/**
	 * Captured from an instance: a `glide_date_time` column answers in the
	 * platform's format, while the datetime widget submits
	 * `<input type="datetime-local">`'s value, which uses `T` and drops zero
	 * seconds. Every date edit would otherwise report as discarded input.
	 */
	it("treats the widget's datetime format as the same value", async () => {
		const { client } = okClient({
			result: {
				sys_id: "a",
				order_date: "2026-08-18 11:00:00",
				install_date: "2026-08-18 00:00:00",
			},
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: {
				order_date: "2026-08-18T11:00",
				install_date: "2026-08-18",
			},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	it("still reports a date the server actually moved", async () => {
		const { client } = okClient({
			result: { sys_id: "a", order_date: "2026-09-01 11:00:00" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: {
				order_date: "2026-08-18T11:00",
			},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0].field).toBe("order_date");
	});

	it("still reports a numeric value the server actually changed", async () => {
		const { client } = okClient({ result: { sys_id: "a", impact: "1" } });
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { impact: "3" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0].field).toBe("impact");
	});

	it("does not treat clearing a field as equal to a stored zero", async () => {
		// `Number("")` is 0, so a blank must not compare numerically.
		const { client } = okClient({ result: { sys_id: "a", cost: "0" } });
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { cost: "" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0].field).toBe("cost");
	});

	/**
	 * Two different all-digit sys_ids exceed a double's precision and would
	 * compare equal as numbers, hiding a reference the server really did change.
	 */
	it("compares long digit strings as text, not as numbers", async () => {
		const { client } = okClient({
			result: { sys_id: "a", caller_id: "12345678901234567890123456789012" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: {
				caller_id: "12345678901234567890123456789099",
			},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0].field).toBe("caller_id");
	});

	/**
	 * A journal write succeeds but the record's column reads back empty — the text
	 * lands in `sys_journal_field`. Comparing it would flag every work-notes entry
	 * as discarded, so callers exclude those fields.
	 */
	it("skips fields the caller asked to ignore", async () => {
		const { client } = okClient({
			result: { sys_id: "a", work_notes: "", description: "mine" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { work_notes: "I called the user back", description: "mine" },
			ignoreFields: ["work_notes"],
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	it("would flag an ignored field if it weren't ignored (guards the fixture)", async () => {
		const { client } = okClient({ result: { sys_id: "a", work_notes: "" } });
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: {
				work_notes: "I called the user back",
			},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0].field).toBe("work_notes");
	});

	/**
	 * The write response is not uniformly stringly-typed: a reference field comes
	 * back as `{link, value}`. Stringifying that gives "[object Object]", which
	 * matches nothing — so every reference field would report as replaced.
	 */
	it("unwraps reference fields, which echo as objects", async () => {
		const { client } = okClient({
			result: {
				sys_id: "a",
				caller_id: {
					link: "http://host/api/now/ui/sys_user/6816f79c",
					value: "6816f79c",
				},
			},
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { caller_id: "6816f79c" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	it("still reports a reference the server actually changed", async () => {
		const { client } = okClient({
			result: { sys_id: "a", caller_id: { link: "…", value: "someone-else" } },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { caller_id: "6816f79c" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0]).toMatchObject({
			field: "caller_id",
			value: "someone-else",
			submitted: "6816f79c",
		});
	});

	/**
	 * A form submits every field it holds, so a value the server derives —
	 * `priority` from `impact` + `urgency` — would otherwise be reported as the
	 * user's discarded input, which they never entered.
	 */
	it("skips untouched fields the server derived, given a baseline", async () => {
		const { client } = okClient({
			result: { sys_id: "a", priority: "1", description: "mine" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { priority: "4", description: "mine" },
			baseline: { priority: "4", description: "was" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.fieldErrors).toEqual([]);
	});

	it("still reports a field the user changed and the server overrode", async () => {
		const { client } = okClient({
			result: { sys_id: "a", description: "rewritten by a rule" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { description: "mine" },
			baseline: { description: "was" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("partial");
		expect(result.fieldErrors[0].field).toBe("description");
	});

	it("compares everything when no baseline is given", async () => {
		// Callers without a loaded record keep the previous, stricter behaviour.
		const { client } = okClient({ result: { sys_id: "a", priority: "1" } });
		expect(
			(
				await saveRecord({
					table: "incident",
					sysId: "a",
					payload: { priority: "4" },
					instance: { httpClient: client },
				})
			).status,
		).toBe("partial");
	});

	it("ignores a field the server didn't echo — unreadable, not unchanged", async () => {
		const { client } = okClient({ result: { sys_id: "a" } });
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { secret: "x" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
	});

	it("does not report values a rule set that we never submitted", async () => {
		// Not an error, and a caller that wants them re-reads the record.
		const { client } = okClient({
			result: { sys_id: "a", state: "2", impact: "1" },
		});
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { state: "2" },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.serverValues.impact).toBeUndefined();
	});

	it("throws when a rule aborted the write", async () => {
		const client = failingClient(403, ABORT_BODY);
		const err = await expectFailure(
			saveRecord({
				table: "incident",
				sysId: "a",
				payload: {},
				instance: { httpClient: client },
			}),
		);
		expect(err.glideError.kind).toBe("business-rule-abort");
	});

	it("treats a response with no echoed record as saved", async () => {
		// A real rejection would have thrown; a missing echo is not evidence of one.
		const { client } = okClient({});
		expect(
			(
				await saveRecord({
					table: "incident",
					sysId: "a",
					payload: {},
					instance: { httpClient: client },
				})
			).status,
		).toBe("success");
	});

	it("propagates a transport failure", async () => {
		const client = failingClient(500, {});
		const err = await expectFailure(
			saveRecord({
				table: "incident",
				sysId: "a",
				payload: {},
				instance: { httpClient: client },
			}),
		);
		expect(err.glideError.kind).toBe("transport");
	});
});

/**
 * Messages a rule pushed with `gs.addInfoMessage`. Bodies captured verbatim
 * from a live instance.
 */
describe("session messages", () => {
	/** The abort body, with the message the rule pushed while refusing. */
	const ABORT_WITH_MESSAGE = {
		error: {
			detail:
				"Operation against file 'x_1234_expense_claim' was aborted by Business Rule 'Claim — block save^c5e3aa01137c47d9a32ca8503581a21b'. Business Rule Stack:Claim — block save",
			message: "Operation Failed",
		},
		status: "failure",
		session: {
			notifications: [
				{
					type: "info",
					text: "demo: this claim is locked and may not be saved",
				},
			],
		},
	};

	it("asks for the envelope on every write verb", async () => {
		const wanted = "X-WantSessionNotificationMessages";
		const { client: updateClient, calls: update } = okClient({ result: {} });
		await updateRecord({
			table: "incident",
			sysId: "a",
			payload: {},
			instance: { httpClient: updateClient },
		});
		expect(
			(update[0].opts as { headers: Record<string, string> }).headers,
		).toHaveProperty(wanted, "true");

		const { client: insertClient, calls: insert } = okClient({
			result: { sys_id: "n1" },
		});
		await insertRecord({
			table: "incident",
			payload: {},
			instance: { httpClient: insertClient },
		});
		expect(
			(insert[0].opts as { headers: Record<string, string> }).headers,
		).toHaveProperty(wanted, "true");

		const { client: removeClient, calls: remove } = okClient({});
		await deleteRecord({
			table: "incident",
			sysId: "a",
			instance: { httpClient: removeClient },
		});
		expect(
			(remove[0].opts as { headers: Record<string, string> }).headers,
		).toHaveProperty(wanted, "true");
	});

	it("carries a rule's message on a failed write", async () => {
		const client = failingClient(403, ABORT_WITH_MESSAGE);
		const err = await expectFailure(
			saveRecord({
				table: "x_1234_expense_claim",
				sysId: "a",
				payload: {},
				instance: { httpClient: client },
			}),
		);
		expect(err.glideError.kind).toBe("business-rule-abort");
		expect(err.glideError.serverMessages).toEqual([
			{
				level: "neutral",
				message: "demo: this claim is locked and may not be saved",
			},
		]);
	});

	it("carries a rule's message on a save it allowed", async () => {
		const { client } = okClient({
			result: { sys_id: "a" },
			session: { notifications: [{ type: "info", text: "claim queued" }] },
		});
		const result = await saveRecord({
			table: "x_1234_expense_claim",
			sysId: "a",
			payload: {},
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
		expect(result.serverMessages).toEqual([
			{ level: "neutral", message: "claim queued" },
		]);
	});

	it("carries a rule's message on an insert", async () => {
		// The insert path narrows to the created record; the envelope is read first.
		const { client } = okClient({
			result: { sys_id: "new1" },
			session: { notifications: [{ type: "error", text: "review required" }] },
		});
		const result = await saveRecord({
			table: "x_1234_expense_claim",
			sysId: "-1",
			payload: {},
			instance: { httpClient: client },
		});
		expect(result.sysId).toBe("new1");
		expect(result.serverMessages).toEqual([
			{ level: "negative", message: "review required" },
		]);
	});

	it("reports no messages when the server sent none", async () => {
		const { client } = okClient({ result: { sys_id: "a" } });
		expect(
			(
				await saveRecord({
					table: "incident",
					sysId: "a",
					payload: {},
					instance: { httpClient: client },
				})
			).serverMessages,
		).toEqual([]);
	});
});

describe("isJournalInternalType", () => {
	it("matches every journal dictionary type", () => {
		for (const t of ["journal", "journal_input", "journal_list"])
			expect(isJournalInternalType(t)).toBe(true);
	});

	it("rejects everything else", () => {
		for (const t of ["string", "glide_date_time", undefined, ""])
			expect(isJournalInternalType(t)).toBe(false);
	});
});

describe("writing numbers", () => {
	type Call = { url: string; method: string; opts: { data?: unknown } };

	function localeClient(globals: unknown) {
		const calls: Call[] = [];
		const client: SnHttpClient = {
			request: async (url, method, opts) => {
				calls.push({ url, method, opts: opts as Call["opts"] });
				return {
					data: url.endsWith("/api/now/graphql") ? globals : { result: {} },
				};
			},
		};
		const written = () => calls.at(-1)?.opts.data;
		return { client, calls, written };
	}

	const separator = (g_decimal_separator: string) => ({
		data: {
			GlideClientScriptingEnvironment_Query: {
				ClientScriptingEnvironment_Globals: { g_decimal_separator },
			},
		},
	});

	const payload = { a: 1.5, b: -1234.5, c: 1e-7, d: 43, text: "1.5" };

	it("writes fractions with the user's decimal separator", async () => {
		const { client, written } = localeClient(separator(","));
		for (const sysId of ["a", "-1"]) {
			await saveRecord({
				table: "incident",
				sysId,
				payload,
				inputDisplayValue: true,
				instance: { httpClient: client },
			});
			expect(written()).toEqual({
				a: "1,5",
				b: "-1234,5",
				c: "0,0000001",
				d: "43",
				text: "1.5",
			});
		}
	});

	it.each([
		"9999999,99",
		"10000000,5",
		"0,001",
		"0,0005",
		"0,0000012345678901234567",
	])("writes %s without losing digits", async (typed) => {
		const { client, written } = localeClient(separator(","));
		await updateRecord({
			table: "incident",
			sysId: "a",
			payload: { a: Number(typed.replace(",", ".")) },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(written()).toEqual({ a: typed });
	});

	it("does not ask for the separator when no number has a fraction", async () => {
		const { client, calls, written } = localeClient(separator(","));
		await updateRecord({
			table: "incident",
			sysId: "a",
			payload: { a: 43, b: 1e21 },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(calls).toHaveLength(1);
		expect(written()).toEqual({ a: "43", b: "1000000000000000000000" });
	});

	it("writes a dot without inputDisplayValue", async () => {
		const { client, calls, written } = localeClient(separator(","));
		await updateRecord({
			table: "incident",
			sysId: "a",
			payload: { a: 10000000.5 },
			instance: { httpClient: client },
		});
		expect(calls).toHaveLength(1);
		expect(written()).toEqual({ a: "10000000.5" });
	});

	it("writes a dot on an instance without the globals query", async () => {
		const { client, written } = localeClient({
			errors: [{ message: "Validation error of type FieldUndefined" }],
		});
		await updateRecord({
			table: "incident",
			sysId: "a",
			payload: { a: 1.5 },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(written()).toEqual({ a: "1.5" });
	});

	it("does not write when the separator cannot be read", async () => {
		const { client, calls } = localeClient({
			errors: [{ message: "Exception while fetching data" }],
		});
		await expectFailure(
			updateRecord({
				table: "incident",
				sysId: "a",
				payload: { a: 1.5 },
				inputDisplayValue: true,
				instance: { httpClient: client },
			}),
		);
		expect(calls).toHaveLength(1);
	});

	it.each([
		["no data", { data: null }],
		["no globals", { data: { GlideClientScriptingEnvironment_Query: {} } }],
		["an empty separator", separator("")],
		[
			"a separator that is not text",
			{
				data: {
					GlideClientScriptingEnvironment_Query: {
						ClientScriptingEnvironment_Globals: { g_decimal_separator: 5 },
					},
				},
			},
		],
	])("does not write when the query returns %s", async (_case, response) => {
		const { client, calls } = localeClient(response);
		await expectFailure(
			updateRecord({
				table: "incident",
				sysId: "a",
				payload: { a: 1.5 },
				inputDisplayValue: true,
				instance: { httpClient: client },
			}),
		);
		expect(calls).toHaveLength(1);
	});

	it("skips a number that matches the baseline in exponent form", async () => {
		const client: SnHttpClient = {
			request: async () => ({
				data: { result: { a: { value: "0.0000002" } } },
			}),
		};
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { a: 1e-7 },
			baseline: { a: 1e-7 },
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
	});

	it("accepts the dot echo of a fraction it wrote with a comma", async () => {
		const client: SnHttpClient = {
			request: async (url) => ({
				data: url.endsWith("/api/now/graphql")
					? separator(",")
					: { result: { a: { value: "1.5", display_value: "1,5" } } },
			}),
		};
		const result = await saveRecord({
			table: "incident",
			sysId: "a",
			payload: { a: 1.5 },
			inputDisplayValue: true,
			instance: { httpClient: client },
		});
		expect(result.status).toBe("success");
	});
});
