import { describe, expect, it } from "vitest";
import type { ListFilters } from "../glide/filters";
import type { ListColumn, ListRecord } from "../glide/types";
import {
	activeFilterCount,
	cellText,
	columnLabelText,
	EMPTY_GROUP_LABEL,
	filterChoiceOptions,
	groupRecords,
	inferColumnFields,
	learnGroupWindow,
	listPageStats,
	listStatusText,
	mergeListColumns,
	nextSort,
	pageItems,
	persistableColumnFields,
	reorderVisible,
	setListFilter,
} from "./view";

function rec(
	sysId: string,
	fields: Record<string, [string, string?]>,
): ListRecord {
	return {
		sysId,
		fields: Object.fromEntries(
			Object.entries(fields).map(([k, [value, displayValue]]) => [
				k,
				{ value, displayValue: displayValue ?? value },
			]),
		),
	} as ListRecord;
}

const layout: ListColumn[] = [
	{ name: "number", label: "Number", internalType: "string", sortable: true },
	{
		name: "state",
		label: "State",
		internalType: "integer",
		sortable: false,
		groupable: true,
		isChoice: true,
	},
];

describe("groupRecords", () => {
	it("groups by value in first-seen order, labelled by display value", () => {
		const groups = groupRecords(
			[
				rec("1", { state: ["1", "New"] }),
				rec("2", { state: ["2", "Done"] }),
				rec("3", { state: ["1", "New"] }),
				rec("4", { state: ["", ""] }),
			],
			"state",
		);
		expect(groups.map((g) => [g.key, g.label, g.records.length])).toEqual([
			["1", "New", 2],
			["2", "Done", 1],
			["", EMPTY_GROUP_LABEL, 1],
		]);
	});
});

describe("pageItems", () => {
	it("lists every page up to 7", () => {
		expect(pageItems(0, 3)).toEqual([0, 1, 2]);
	});

	it("collapses long ranges around the current page", () => {
		expect(pageItems(5, 20)).toEqual([0, "gap", 4, 5, 6, "gap", 19]);
		expect(pageItems(0, 20)).toEqual([0, 1, "gap", 19]);
	});
});

describe("listStatusText", () => {
	it("describes loading, empty and counted lists", () => {
		expect(listStatusText(null, undefined)).toBe("Loading…");
		expect(listStatusText([], 0)).toBe("0 records");
		const rows = [rec("1", {})];
		expect(listStatusText(rows, undefined)).toBe("1 records");
		expect(listStatusText(rows, 9)).toBe("1 of 9 records");
	});
});

describe("filters", () => {
	it("counts only active filters", () => {
		expect(activeFilterCount(undefined)).toBe(0);
		expect(
			activeFilterCount({
				a: { operator: "contains", value: "x" },
				b: { operator: "contains", value: " " },
				c: { operator: "isempty", value: "" },
			}),
		).toBe(2);
	});

	it("sets and clears one field's filter without mutating", () => {
		const filters: ListFilters = { a: { operator: "contains", value: "x" } };
		const next = setListFilter(filters, "b", { operator: "is", value: "1" });
		expect(Object.keys(next)).toEqual(["a", "b"]);
		expect(Object.keys(filters)).toEqual(["a"]);
		expect(setListFilter(next, "a", null)).toEqual({
			b: { operator: "is", value: "1" },
		});
	});
});

describe("nextSort", () => {
	it("flips the same field and starts a new one ascending", () => {
		expect(nextSort({ field: "a", dir: "asc" }, "a")).toEqual({
			field: "a",
			dir: "desc",
		});
		expect(nextSort({ field: "a", dir: "desc" }, "b")).toEqual({
			field: "b",
			dir: "asc",
		});
		expect(nextSort(null, "a")).toEqual({ field: "a", dir: "asc" });
	});
});

describe("cells and labels", () => {
	it("infers columns from the first row, without sys_id", () => {
		expect(inferColumnFields([rec("1", { sys_id: ["1"], a: ["x"] })])).toEqual([
			"a",
		]);
		expect(inferColumnFields([])).toEqual([]);
	});

	it("shows the display value, or the raw value on request", () => {
		const row = rec("1", { state: ["2", "Done"], blank: ["v", ""] });
		expect(cellText(row, "state")).toBe("Done");
		expect(cellText(row, "state", true)).toBe("2");
		expect(cellText(row, "blank")).toBe("v");
		expect(cellText(row, "missing")).toBe("");
	});

	it("labels a column by its string label, else its field", () => {
		expect(columnLabelText({ field: "a", label: "A" })).toBe("A");
		expect(columnLabelText({ field: "a", label: {} })).toBe("a");
		expect(columnLabelText({ field: "a" })).toBe("a");
	});
});

describe("mergeListColumns", () => {
	it("derives columns from the layout when none are declared", () => {
		expect(mergeListColumns(undefined, layout)?.map((c) => c.field)).toEqual([
			"number",
			"state",
		]);
		expect(mergeListColumns(undefined, [])).toBeUndefined();
	});

	it("fills declared columns from the layout without overriding them", () => {
		const [state] = mergeListColumns(
			[{ field: "state", label: "Status", width: 10 }],
			layout,
		) as { field: string; label?: unknown; width?: number }[];
		expect(state).toEqual({
			field: "state",
			label: "Status",
			width: 10,
			sortable: false,
			groupable: true,
			internalType: "integer",
			isChoice: true,
		});
	});

	it("lets a personalized selection pick and order the columns", () => {
		const cols = mergeListColumns([{ field: "state", width: 10 }], layout, [
			"number",
			"state",
			"extra",
		]) as { field: string; width?: number }[];
		expect(cols.map((c) => c.field)).toEqual(["number", "state", "extra"]);
		expect(cols[1].width).toBe(10);
	});
});

describe("persistableColumnFields", () => {
	it("drops render-only columns when the real fields are known", () => {
		expect(
			persistableColumnFields(["a", "actions"], new Set(["a", "b"])),
		).toEqual(["a"]);
		expect(persistableColumnFields(["a", "actions"], null)).toEqual([
			"a",
			"actions",
		]);
	});
});

describe("grouped paging", () => {
	it("learns the window from a page with more groups to come", () => {
		expect(learnGroupWindow(null, 5, 5)).toBeNull();
		expect(learnGroupWindow(null, 5, 12)).toBe(5);
		expect(learnGroupWindow(7, 2, 12)).toBe(7);
	});

	it("pages records ungrouped and groups when grouped", () => {
		expect(listPageStats({ pageSize: 20, recordCount: 20, total: 90 })).toEqual(
			{ pageStep: 20, count: 20, total: 90 },
		);
		expect(
			listPageStats({
				pageSize: 20,
				recordCount: 60,
				total: 90,
				grouped: { groupsOnPage: 3, groupCount: 8, groupWindow: null },
			}),
		).toEqual({ pageStep: 3, count: 3, total: 8 });
	});
});

describe("reorderVisible", () => {
	it("moves a block past its visible neighbour", () => {
		expect(
			reorderVisible(
				["a", "b", "c", "d"],
				["a", "b", "c", "d"],
				new Set(["c", "d"]),
				"up",
			),
		).toEqual(["a", "c", "d", "b"]);
	});

	it("shifts hidden fields out of the way", () => {
		expect(
			reorderVisible(["a", "h", "b"], ["a", "b"], new Set(["b"]), "up"),
		).toEqual(["b", "a", "h"]);
	});

	it("leaves an edge field in place", () => {
		expect(
			reorderVisible(["a", "b"], ["a", "b"], new Set(["a"]), "up"),
		).toEqual(["a", "b"]);
	});
});

describe("filterChoiceOptions", () => {
	it("drops the blank placeholder, and is null when nothing is left", () => {
		expect(
			filterChoiceOptions([
				{ value: "", label: "-- None --" },
				{ value: "1", label: "New" },
			]),
		).toEqual([{ value: "1", label: "New" }]);
		expect(
			filterChoiceOptions([{ value: "", label: "-- None --" }]),
		).toBeNull();
		expect(filterChoiceOptions(undefined)).toBeNull();
	});
});
