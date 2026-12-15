import { describe, expect, it } from "vitest";
import {
	buildFilterQuery,
	getListFilterOperator,
	isListFilterActive,
	LIST_FILTER_OPERATORS,
	recordMatchesFilters,
} from "./filters";
import type { ListRecord } from "./types";

function makeRecord(
	fields: Record<string, { value: string; displayValue?: string }>,
): ListRecord {
	return {
		sysId: "1",
		fields: Object.fromEntries(
			Object.entries(fields).map(([k, v]) => [
				k,
				{ value: v.value, displayValue: v.displayValue ?? v.value },
			]),
		),
	};
}

describe("isListFilterActive", () => {
	it("is false for undefined or blank-value operators", () => {
		expect(isListFilterActive(undefined)).toBe(false);
		expect(isListFilterActive({ operator: "contains", value: "" })).toBe(false);
		expect(isListFilterActive({ operator: "contains", value: "   " })).toBe(
			false,
		);
	});

	it("is true once a value operator has a value", () => {
		expect(isListFilterActive({ operator: "contains", value: "x" })).toBe(true);
	});

	it("is always true for unary operators (no value needed)", () => {
		expect(isListFilterActive({ operator: "isempty", value: "" })).toBe(true);
		expect(isListFilterActive({ operator: "isnotempty", value: "" })).toBe(
			true,
		);
	});
});

describe("getListFilterOperator", () => {
	it("looks up an operator definition", () => {
		expect(getListFilterOperator("contains")?.query).toBe("LIKE");
		expect(getListFilterOperator("notcontains")?.query).toBe("NOT LIKE");
		expect(getListFilterOperator("isempty")?.unary).toBe(true);
	});

	it("exposes the full catalogue in menu order", () => {
		expect(LIST_FILTER_OPERATORS.map((o) => o.value)).toEqual([
			"is",
			"isnot",
			"startswith",
			"endswith",
			"contains",
			"notcontains",
			"isempty",
			"isnotempty",
			"in",
		]);
	});

	it("marks `in` as hidden (not offered in the operator menu)", () => {
		expect(getListFilterOperator("in")?.hidden).toBe(true);
		expect(getListFilterOperator("is")?.hidden).toBeUndefined();
	});
});

describe("buildFilterQuery", () => {
	it("encodes each operator with its ServiceNow token", () => {
		expect(buildFilterQuery({ f: { operator: "is", value: "x" } })).toBe("f=x");
		expect(buildFilterQuery({ f: { operator: "isnot", value: "x" } })).toBe(
			"f!=x",
		);
		expect(
			buildFilterQuery({ f: { operator: "startswith", value: "x" } }),
		).toBe("fSTARTSWITHx");
		expect(buildFilterQuery({ f: { operator: "endswith", value: "x" } })).toBe(
			"fENDSWITHx",
		);
		expect(buildFilterQuery({ f: { operator: "contains", value: "x" } })).toBe(
			"fLIKEx",
		);
		expect(
			buildFilterQuery({ f: { operator: "notcontains", value: "x" } }),
		).toBe("fNOT LIKEx");
	});

	it("omits the value for unary operators", () => {
		expect(buildFilterQuery({ f: { operator: "isempty", value: "" } })).toBe(
			"fISEMPTY",
		);
		expect(buildFilterQuery({ f: { operator: "isnotempty", value: "" } })).toBe(
			"fISNOTEMPTY",
		);
	});

	it("joins multiple clauses with ^ and skips inactive ones", () => {
		expect(
			buildFilterQuery({
				a: { operator: "contains", value: "x" },
				b: { operator: "contains", value: "" }, // inactive → skipped
				c: { operator: "is", value: "1" },
			}),
		).toBe("aLIKEx^c=1");
	});

	it("returns an empty string when no filters are active", () => {
		expect(buildFilterQuery({})).toBe("");
		expect(buildFilterQuery({ a: { operator: "contains", value: "" } })).toBe(
			"",
		);
	});

	it("encodes `in` with its comma-joined value list, unquoted", () => {
		expect(
			buildFilterQuery({ priority: { operator: "in", value: "1,2" } }),
		).toBe("priorityIN1,2");
	});

	it.each([
		["contains", "a^b", "fLIKEa^^b"],
		["contains", "a^", "fLIKEa^^"],
		["contains", "zzz^ORactive=true", "fLIKEzzz^^ORactive=true"],
		["is", "zzz^NQactive=true", "f=zzz^^NQactive=true"],
		["contains", "zzz^ORDERBYnumber", "fLIKEzzz^^ORDERBYnumber"],
		["contains", "zzz^GROUPBYstate", "fLIKEzzz^^GROUPBYstate"],
		["in", "1,2^NQactive=true", "fIN1,2^^NQactive=true"],
	] as const)("escapes the ^ in a %s value of %s", (operator, value, query) => {
		expect(buildFilterQuery({ f: { operator, value } })).toBe(query);
	});
});

describe("recordMatchesFilters", () => {
	const rec = makeRecord({
		number: { value: "INC001" },
		short_description: { value: "Email server down" },
		state: { value: "1", displayValue: "New" },
		assigned_to: { value: "" },
	});

	it("passes a row that satisfies every active filter", () => {
		expect(
			recordMatchesFilters(rec, {
				short_description: { operator: "contains", value: "email" },
				number: { operator: "startswith", value: "INC" },
			}),
		).toBe(true);
	});

	it("fails a row that misses any filter", () => {
		expect(
			recordMatchesFilters(rec, {
				short_description: { operator: "contains", value: "printer" },
			}),
		).toBe(false);
	});

	it("matches against the display value as well as the raw value", () => {
		// state raw is "1", display is "New"
		expect(
			recordMatchesFilters(rec, { state: { operator: "is", value: "new" } }),
		).toBe(true);
		expect(
			recordMatchesFilters(rec, { state: { operator: "is", value: "1" } }),
		).toBe(true);
	});

	it("honours the empty / not-empty operators against the raw value", () => {
		expect(
			recordMatchesFilters(rec, {
				assigned_to: { operator: "isempty", value: "" },
			}),
		).toBe(true);
		expect(
			recordMatchesFilters(rec, {
				assigned_to: { operator: "isnotempty", value: "" },
			}),
		).toBe(false);
		expect(
			recordMatchesFilters(rec, {
				number: { operator: "isnotempty", value: "" },
			}),
		).toBe(true);
	});

	it("ignores blank-value filters (treated as no filter)", () => {
		expect(
			recordMatchesFilters(rec, {
				short_description: { operator: "contains", value: "" },
			}),
		).toBe(true);
	});

	it("matches `in` against any value in the comma-joined list, raw or display", () => {
		expect(
			recordMatchesFilters(rec, { state: { operator: "in", value: "2,new" } }),
		).toBe(true);
		expect(
			recordMatchesFilters(rec, { state: { operator: "in", value: "2,3" } }),
		).toBe(false);
	});
});
