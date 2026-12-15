import { describe, expect, it } from "vitest";
import {
	numberConstraints,
	optionIndexOf,
	parseNumberInput,
	schemaValueOf,
	toBoolean,
	toDateTimeLocal,
	valueString,
} from "./values";

describe("valueString", () => {
	it("renders nullish as empty and everything else as a string", () => {
		expect(valueString(undefined)).toBe("");
		expect(valueString(null)).toBe("");
		expect(valueString(0)).toBe("0");
		expect(valueString(false)).toBe("false");
	});
});

describe("toBoolean", () => {
	it("accepts true and the platform's 'true'", () => {
		expect(toBoolean(true)).toBe(true);
		expect(toBoolean("true")).toBe(true);
		expect(toBoolean("false")).toBe(false);
		expect(toBoolean(1)).toBe(false);
	});
});

describe("schemaValueOf", () => {
	it("restores enum and oneOf value types", () => {
		expect(schemaValueOf({ enum: [1, 2] }, "2")).toBe(2);
		expect(
			schemaValueOf({ oneOf: [{ const: true }, { const: false }] }, "false"),
		).toBe(false);
	});

	it("passes unlisted values through as strings", () => {
		expect(schemaValueOf({ enum: [1, 2] }, "3")).toBe("3");
		expect(schemaValueOf({}, "x")).toBe("x");
	});
});

describe("parseNumberInput", () => {
	it("parses by schema type and drops what doesn't parse", () => {
		expect(parseNumberInput("", { type: "number" })).toBeUndefined();
		expect(parseNumberInput("2.5", { type: "integer" })).toBe(2);
		expect(parseNumberInput("2.5", { type: "number" })).toBe(2.5);
		expect(parseNumberInput("abc")).toBeUndefined();
	});

	it("keeps unfinished input as text with keepPartial", () => {
		const opts = { keepPartial: true };
		expect(parseNumberInput("", undefined, opts)).toBeUndefined();
		expect(parseNumberInput("-", undefined, opts)).toBe("-");
		expect(parseNumberInput("1e", undefined, opts)).toBe("1e");
		expect(parseNumberInput("12", undefined, opts)).toBe(12);
	});
});

describe("numberConstraints", () => {
	it("derives step, min and max", () => {
		expect(numberConstraints({ type: "number" })).toEqual({
			step: "any",
			min: undefined,
			max: undefined,
		});
		expect(
			numberConstraints({ type: "integer", minimum: 0, maximum: 9 }),
		).toEqual({ step: "1", min: 0, max: 9 });
		expect(numberConstraints({ multipleOf: 0.5 }).step).toBe("0.5");
	});
});

describe("toDateTimeLocal", () => {
	it("swaps the platform's space separator for T", () => {
		expect(toDateTimeLocal("2026-08-18 11:00:00")).toBe("2026-08-18T11:00:00");
		expect(toDateTimeLocal(undefined)).toBe("");
	});
});

describe("optionIndexOf", () => {
	it("matches by string value", () => {
		const options = [{ value: "1" }, { value: "2" }];
		expect(optionIndexOf(options, 2)).toBe(1);
		expect(optionIndexOf(options, null)).toBe(-1);
	});
});
