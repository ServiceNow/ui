import { describe, expect, it } from "vitest";
import {
	groupFieldErrors,
	journalFieldsOf,
	replacedFieldsMessage,
	resolveStripMarkup,
	toSaveOutcome,
} from "./save";

describe("journalFieldsOf", () => {
	it("picks journal fields by internal type", () => {
		expect(
			journalFieldsOf({
				type: "object",
				properties: {
					work_notes: {
						type: "string",
						"x-snc-internal-type": "journal_input",
					},
					short_description: {
						type: "string",
						"x-snc-internal-type": "string",
					},
				} as never,
			}),
		).toEqual(["work_notes"]);
		expect(journalFieldsOf(undefined)).toEqual([]);
	});
});

describe("groupFieldErrors", () => {
	it("groups messages by field, in order", () => {
		expect(
			groupFieldErrors([
				{ field: "a", message: "1" },
				{ field: "b", message: "2" },
				{ field: "a", message: "3" },
			]),
		).toEqual({ a: ["1", "3"], b: ["2"] });
	});
});

describe("toSaveOutcome", () => {
	it("is undefined for a clean, silent save", () => {
		expect(
			toSaveOutcome({ status: "success", fieldErrors: [], serverMessages: [] }),
		).toBeUndefined();
	});

	it("reports a narrated success", () => {
		const message = { level: "neutral" as const, message: "Thanks" };
		expect(
			toSaveOutcome({
				status: "success",
				fieldErrors: [],
				serverMessages: [message],
			}),
		).toEqual({
			fieldErrors: {},
			replacedFields: [],
			serverMessages: [message],
		});
	});

	it("reports the replaced fields of a partial save", () => {
		expect(
			toSaveOutcome({
				status: "partial",
				fieldErrors: [{ field: "priority", message: "Recalculated" }],
				serverMessages: [],
			}),
		).toEqual({
			fieldErrors: { priority: ["Recalculated"] },
			replacedFields: ["priority"],
			serverMessages: [],
		});
	});
});

describe("replacedFieldsMessage", () => {
	it("names fields by label", () => {
		expect(
			replacedFieldsMessage(
				[{ name: "priority", schema: { title: "Priority" }, required: false }],
				["priority", "state"],
			),
		).toBe(
			"Saved, but the server replaced what you entered for: Priority, state",
		);
	});
});

describe("resolveStripMarkup", () => {
	it("prefers the explicit setting, then allowDangerousMarkup", () => {
		expect(resolveStripMarkup(true, true)).toBe(true);
		expect(resolveStripMarkup(undefined, true)).toBe(false);
		expect(resolveStripMarkup(undefined, false)).toBeUndefined();
	});
});
