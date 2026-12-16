import { describe, expect, it } from "vitest";
import {
	buildFilterQuery,
	getDefaultListFilterOperatorForType,
	getListFilterOperator,
	getListFilterOperatorsForType,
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

	it.each([
		["on", "2026-12-16", true],
		["on", "2026-12", false],
		["on", "16/12/2026", false],
		["on", "2026-12-16') + gs.getUserName() + ('", false],
		["between", "2026-12-01,2026-12-16", true],
		["between", "2026-12-01,", false],
		["between", "2026-12-01", false],
	] as const)("treats %s %s as applied: %s", (operator, value, applied) => {
		expect(isListFilterActive({ operator, value })).toBe(applied);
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
			"on",
			"noton",
			"before",
			"after",
			"between",
		]);
	});

	it("marks `in` as hidden (not offered in the operator menu)", () => {
		expect(getListFilterOperator("in")?.hidden).toBe(true);
		expect(getListFilterOperator("is")?.hidden).toBeUndefined();
	});
});

describe("getListFilterOperatorsForType", () => {
	const menu = (type?: string) =>
		getListFilterOperatorsForType(type).map((o) => o.value);

	it("gives a boolean or numeric column the equality operators, starting on is", () => {
		for (const type of ["boolean", "integer", "decimal", "timer"]) {
			expect(menu(type)).toEqual(["is", "isnot", "isempty", "isnotempty"]);
			expect(getDefaultListFilterOperatorForType(type)).toBe("is");
		}
	});

	it("orders a type's menu as the platform does", () => {
		expect(menu("string")).toEqual([
			"startswith",
			"endswith",
			"contains",
			"notcontains",
			"is",
			"isnot",
			"isempty",
			"isnotempty",
		]);
		expect(menu("reference")).toEqual([
			"is",
			"isnot",
			"isempty",
			"isnotempty",
			"startswith",
			"endswith",
			"contains",
			"notcontains",
		]);
		expect(menu("html")).toEqual([
			"contains",
			"notcontains",
			"isempty",
			"isnotempty",
		]);
	});

	it("starts on contains when the type's menu offers it", () => {
		for (const type of ["string", "reference", "html"]) {
			expect(getDefaultListFilterOperatorForType(type)).toBe("contains");
		}
	});

	it("gives a date column the date operators, starting on on", () => {
		for (const type of ["glide_date_time", "glide_date", "due_date"]) {
			expect(menu(type)).toEqual([
				"on",
				"noton",
				"before",
				"after",
				"between",
				"isempty",
				"isnotempty",
			]);
			expect(getDefaultListFilterOperatorForType(type)).toBe("on");
		}
	});

	it("offers between only to a date column", () => {
		expect(menu("integer")).not.toContain("between");
		expect(menu("string")).not.toContain("between");
	});

	it("gives an unlisted type, or one with no supported operator, the platform's is and is not", () => {
		for (const type of ["password", "user_image", "u_custom", "journal"]) {
			expect(menu(type)).toEqual(["is", "isnot"]);
			expect(getDefaultListFilterOperatorForType(type)).toBe("is");
		}
	});

	it("gives a column with no internalType every operator that isn't hidden or a date operator", () => {
		const full = LIST_FILTER_OPERATORS.filter((o) => !o.hidden && !o.date).map(
			(o) => o.value,
		);
		expect(menu(undefined)).toEqual(full);
		expect(getDefaultListFilterOperatorForType(undefined)).toBe("contains");
	});

	it("keeps an attachment's menu of unary operators only", () => {
		expect(menu("sc_attachment")).toEqual(["isempty", "isnotempty"]);
		expect(getDefaultListFilterOperatorForType("sc_attachment")).toBe(
			"isempty",
		);
	});
});

describe("buildFilterQuery", () => {
	it("tests a filter's queryField in place of its key", () => {
		expect(
			buildFilterQuery({
				assignment_group: {
					operator: "is",
					value: "Openspace",
					queryField: "assignment_group.name",
				},
				caller_id: { operator: "is", value: "681ccaf9" },
			}),
		).toBe("assignment_group.name=Openspace^caller_id=681ccaf9");
	});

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

	it.each([
		[
			"on",
			"2026-12-16",
			"fON2026-12-16@javascript:gs.dateGenerate('2026-12-16','start')@javascript:gs.dateGenerate('2026-12-16','end')",
		],
		[
			"noton",
			"2026-12-16",
			"fNOTON2026-12-16@javascript:gs.dateGenerate('2026-12-16','start')@javascript:gs.dateGenerate('2026-12-16','end')",
		],
		[
			"before",
			"2026-12-16",
			"f<javascript:gs.dateGenerate('2026-12-16','00:00:00')",
		],
		[
			"after",
			"2026-12-16",
			"f>javascript:gs.dateGenerate('2026-12-16','23:59:59')",
		],
		[
			"between",
			"2026-12-01,2026-12-16",
			"fBETWEENjavascript:gs.dateGenerate('2026-12-01','00:00:00')@javascript:gs.dateGenerate('2026-12-16','23:59:59')",
		],
	] as const)("encodes %s %s in the user's time zone", (operator, value, query) => {
		expect(buildFilterQuery({ f: { operator, value } })).toBe(query);
	});

	it("builds no clause from a value that isn't a date", () => {
		expect(
			buildFilterQuery({
				f: { operator: "on", value: "2026-12-16') + gs.getUserName() + ('" },
			}),
		).toBe("");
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

	it("matches on the filter's key and ignores its queryField", () => {
		const row = makeRecord({
			assignment_group: { value: "36c741fa", displayValue: "Openspace" },
		});
		expect(
			recordMatchesFilters(row, {
				assignment_group: {
					operator: "is",
					value: "openspace",
					queryField: "assignment_group.name",
				},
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

	describe("date operators", () => {
		const dated = makeRecord({
			opened_at: { value: "2026-12-16 10:30:00" },
			due: { value: "" },
		});
		const match = (
			operator: "on" | "noton" | "before" | "after" | "between",
			value: string,
			field = "opened_at",
		) => recordMatchesFilters(dated, { [field]: { operator, value } });

		it("compares the date the raw value starts with", () => {
			expect(match("on", "2026-12-16")).toBe(true);
			expect(match("on", "2026-12-15")).toBe(false);
			expect(match("noton", "2026-12-15")).toBe(true);
			expect(match("before", "2026-12-17")).toBe(true);
			expect(match("before", "2026-12-16")).toBe(false);
			expect(match("after", "2026-12-15")).toBe(true);
			expect(match("after", "2026-12-16")).toBe(false);
		});

		it("includes both ends of a between range", () => {
			expect(match("between", "2026-12-16,2026-12-20")).toBe(true);
			expect(match("between", "2026-12-01,2026-12-16")).toBe(true);
			expect(match("between", "2026-12-17,2026-12-20")).toBe(false);
		});

		it("doesn't match an empty value", () => {
			expect(match("on", "2026-12-16", "due")).toBe(false);
			expect(match("noton", "2026-12-16", "due")).toBe(false);
		});
	});
});
