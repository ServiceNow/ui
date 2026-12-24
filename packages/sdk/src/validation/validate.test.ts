import { describe, expect, it } from "vitest";
import type { FieldSpec } from "../walk";
import { hasValue, isEditableField, validateFieldValue } from "./validate";

function field(
	name: string,
	schema: FieldSpec["schema"],
	extra?: Partial<FieldSpec>,
): FieldSpec {
	return { name, schema, required: false, ...extra };
}

describe("hasValue", () => {
	it("treats null, undefined, empty string, whitespace and [] as empty", () => {
		expect(hasValue(null)).toBe(false);
		expect(hasValue(undefined)).toBe(false);
		expect(hasValue("")).toBe(false);
		expect(hasValue("   ")).toBe(false);
		expect(hasValue([])).toBe(false);
	});

	it("treats non-empty values as present (including 0 and false)", () => {
		expect(hasValue("x")).toBe(true);
		expect(hasValue(0)).toBe(true);
		expect(hasValue(false)).toBe(true);
		expect(hasValue(["a"])).toBe(true);
	});
});

describe("isEditableField", () => {
	it("is false for readonly / disabled / display / schema.readOnly", () => {
		expect(
			isEditableField(
				field("a", { type: "string" }, { ui: { "ui:readonly": true } }),
			),
		).toBe(false);
		expect(
			isEditableField(
				field("a", { type: "string" }, { ui: { "ui:disabled": true } }),
			),
		).toBe(false);
		expect(
			isEditableField(
				field("a", { type: "string" }, { ui: { "ui:displaymode": "display" } }),
			),
		).toBe(false);
		expect(
			isEditableField(field("a", { type: "string", readOnly: true })),
		).toBe(false);
	});

	it("is true for an ordinary editable field", () => {
		expect(isEditableField(field("a", { type: "string" }))).toBe(true);
	});
});

describe("validateFieldValue — constraints", () => {
	it("validates email format", () => {
		expect(
			validateFieldValue(
				field("e", { type: "string", format: "email" }),
				"nope",
			),
		).toEqual(["Enter a valid email address"]);
		expect(
			validateFieldValue(
				field("e", { type: "string", format: "email" }),
				"a@b.co",
			),
		).toEqual([]);
	});

	it("validates a time of day", () => {
		const f = field("t", { type: "string", format: "time" });
		expect(validateFieldValue(f, "01:30:00")).toEqual([]);
		expect(validateFieldValue(f, "01:30")).toEqual([]);
		expect(validateFieldValue(f, "09:00:00Z")).toEqual([]);
		expect(validateFieldValue(f, "09:00:00.250")).toEqual([]);
		expect(validateFieldValue(f, "09:00:00+05:30")).toEqual([]);
		expect(validateFieldValue(f, "1:30")).toEqual(["Enter a valid time"]);
		expect(validateFieldValue(f, "23:59:59")).toEqual([]);
		for (const bad of ["24:00", "25:61:99", "09:60", "09:00:60", "09:00+99:99"])
			expect(validateFieldValue(f, bad)).toEqual(["Enter a valid time"]);
		expect(validateFieldValue(f, "2025-10-20T09:00")).toEqual([
			"Enter a valid time",
		]);
	});

	it("validates pattern", () => {
		const f = field("p", { type: "string", pattern: "^[0-9]+$" });
		expect(validateFieldValue(f, "12a")).toEqual([
			"Value does not match the required format",
		]);
		expect(validateFieldValue(f, "123")).toEqual([]);
	});

	it("validates length bounds", () => {
		const f = field("s", { type: "string", minLength: 3, maxLength: 5 });
		expect(validateFieldValue(f, "ab")).toEqual([
			"Must be at least 3 characters",
		]);
		expect(validateFieldValue(f, "abcdef")).toEqual([
			"Must be at most 5 characters",
		]);
		expect(validateFieldValue(f, "abcd")).toEqual([]);
	});

	it("validates numeric type and bounds", () => {
		const f = field("n", { type: "integer", minimum: 1, maximum: 10 });
		expect(validateFieldValue(f, "abc")).toEqual(["Enter a valid number"]);
		// What the number widget stores for text the browser can't read.
		expect(validateFieldValue(f, Number.NaN)).toEqual(["Enter a valid number"]);
		expect(validateFieldValue(f, "1.5")).toEqual(["Enter a whole number"]);
		expect(validateFieldValue(f, "0")).toEqual(["Must be at least 1"]);
		expect(validateFieldValue(f, "11")).toEqual(["Must be at most 10"]);
		expect(validateFieldValue(f, "5")).toEqual([]);
	});

	it("validates enum membership", () => {
		const f = field("c", { type: "string", enum: ["low", "high"] });
		expect(validateFieldValue(f, "medium")).toEqual(["Select a valid option"]);
		expect(validateFieldValue(f, "low")).toEqual([]);
	});

	it("rejects any value for a choice field with no choices", () => {
		const f = field("c", { type: "string", oneOf: [] });
		expect(validateFieldValue(f, "anything")).toEqual([
			"Select a valid option",
		]);
	});

	it("ignores an invalid regex in the schema rather than throwing", () => {
		const f = field("p", { type: "string", pattern: "(" });
		expect(() => validateFieldValue(f, "x")).not.toThrow();
		expect(validateFieldValue(f, "x")).toEqual([]);
	});
});

describe("validateFieldValue with dates and times that do not exist", () => {
	const field = (format: string) =>
		({ name: "when", schema: { type: "string", format } }) as Parameters<
			typeof validateFieldValue
		>[0];

	it.each([
		"2026-02-31",
		"2025-02-29",
		"2026-13-01",
		"2026-00-10",
	])("rejects the date %s", (value) => {
		expect(validateFieldValue(field("date"), value)).toEqual([
			"Enter a valid date",
		]);
	});

	it("accepts a leap day", () => {
		expect(validateFieldValue(field("date"), "2024-02-29")).toEqual([]);
	});

	it.each([
		"2026-02-31T10:00",
		"2026-03-05 24:00",
		"2026-03-05T10:60",
	])("rejects the date-time %s", (value) => {
		expect(validateFieldValue(field("date-time"), value)).toEqual([
			"Enter a valid date and time",
		]);
	});
});
