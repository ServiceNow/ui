import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return {
		...actual,
		runDataLookup: vi.fn(),
	};
});

import {
	type DataLookupField,
	runDataLookup,
} from "@servicenow/core-components";
import { useDataLookup } from "./useDataLookup";

// incident: impact + urgency drive the priority lookup; priority itself drives
// a second (chained) lookup for demonstration.
const priorityLookup: DataLookupField[] = [
	{ field: "impact", definitions: [{ name: "Priority", sysId: "dl_pri" }] },
	{ field: "urgency", definitions: [{ name: "Priority", sysId: "dl_pri" }] },
];

beforeEach(() => {
	vi.mocked(runDataLookup).mockResolvedValue([
		{ name: "priority", value: "1", displayValue: "1 - Critical" },
	]);
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useDataLookup", () => {
	const baseOpts = {
		table: "incident",
		sysId: "rec1",
		fields: priorityLookup,
		encodedRecord: "enc",
	};

	it("returns null and does not call the server when the changed field drives no lookup", async () => {
		const { result } = renderHook(() => useDataLookup(baseOpts));
		const updates = await result.current.recompute("short_description", {
			short_description: "x",
		});
		expect(updates).toBeNull();
		expect(vi.mocked(runDataLookup)).not.toHaveBeenCalled();
	});

	it("is inert when table is absent (schema mode)", async () => {
		const { result } = renderHook(() =>
			useDataLookup({ ...baseOpts, table: undefined }),
		);
		const updates = await result.current.recompute("impact", { impact: "1" });
		expect(updates).toBeNull();
		expect(vi.mocked(runDataLookup)).not.toHaveBeenCalled();
	});

	it("recomputes the derived field when a triggering field changes", async () => {
		const { result } = renderHook(() => useDataLookup(baseOpts));
		const updates = await result.current.recompute(
			"impact",
			{ impact: "1", urgency: "1" },
			{},
		);
		expect(updates).toEqual({
			values: { priority: "1" },
			displayValues: { priority: "1 - Critical" },
		});
	});

	it("posts the definition sys_id, table, sys_id, encodedRecord and serialized fields", async () => {
		const { result } = renderHook(() => useDataLookup(baseOpts));
		await result.current.recompute(
			"impact",
			{ impact: "1", urgency: "2" },
			{ impact: "1 - High" },
		);
		expect(vi.mocked(runDataLookup)).toHaveBeenCalledWith(
			expect.objectContaining({
				definitionSysId: "dl_pri",
				table: "incident",
				sysId: "rec1",
				encodedRecord: "enc",
				fields: expect.arrayContaining([
					{ name: "impact", value: "1", displayValue: "1 - High" },
					{ name: "urgency", value: "2", displayValue: "2" },
				]),
				instance: undefined,
			}),
		);
	});

	it("follows a cascade when a recomputed field drives its own lookup", async () => {
		const chained: DataLookupField[] = [
			{ field: "impact", definitions: [{ name: "Priority", sysId: "dl_pri" }] },
			{
				field: "priority",
				definitions: [{ name: "Assign", sysId: "dl_assign" }],
			},
		];
		vi.mocked(runDataLookup)
			.mockResolvedValueOnce([
				{ name: "priority", value: "1", displayValue: "1 - Critical" },
			])
			.mockResolvedValueOnce([
				{ name: "assignment_group", value: "g1", displayValue: "Network" },
			]);

		const { result } = renderHook(() =>
			useDataLookup({ ...baseOpts, fields: chained }),
		);
		const updates = await result.current.recompute("impact", { impact: "1" });

		expect(vi.mocked(runDataLookup)).toHaveBeenCalledTimes(2);
		expect(vi.mocked(runDataLookup).mock.calls[1][0]).toEqual(
			expect.objectContaining({ definitionSysId: "dl_assign" }),
		);
		expect(updates?.values).toEqual({
			priority: "1",
			assignment_group: "g1",
		});
	});

	it("returns null and keeps going when a definition request fails", async () => {
		vi.mocked(runDataLookup).mockRejectedValue(new Error("boom"));
		const { result } = renderHook(() => useDataLookup(baseOpts));
		const updates = await result.current.recompute("impact", { impact: "1" });
		expect(updates).toBeNull();
	});
});
