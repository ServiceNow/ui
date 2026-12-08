import { describe, expect, it, vi } from "vitest";
import { recomputeDataLookups } from "./lookup";
import type { DataLookupField } from "./types";

const fields: DataLookupField[] = [
	{ field: "impact", definitions: [{ name: "Priority", sysId: "dl_pri" }] },
	{ field: "priority", definitions: [{ name: "Escalation", sysId: "dl_esc" }] },
];

const base = { table: "incident", sysId: "r1", fields, data: { impact: "1" } };

describe("recomputeDataLookups", () => {
	it("is null when the field drives no lookup", async () => {
		const run = vi.fn();
		expect(
			await recomputeDataLookups({ ...base, changedField: "urgency", run }),
		).toBeNull();
		expect(run).not.toHaveBeenCalled();
	});

	it("follows cascades, each step seeing the results so far", async () => {
		const run = vi.fn(async ({ definitionSysId, fields: sent }) =>
			definitionSysId === "dl_pri"
				? [{ name: "priority", value: "1", displayValue: "1 - Critical" }]
				: sent.some((f: { name: string }) => f.name === "priority")
					? [{ name: "escalation", value: "2", displayValue: "High" }]
					: [],
		);
		const updates = await recomputeDataLookups({
			...base,
			changedField: "impact",
			run,
		});
		expect(run).toHaveBeenCalledTimes(2);
		expect(updates).toEqual({
			values: { priority: "1", escalation: "2" },
			displayValues: { priority: "1 - Critical", escalation: "High" },
		});
	});

	it("skips a failing definition", async () => {
		const run = vi.fn().mockRejectedValue(new Error("boom"));
		expect(
			await recomputeDataLookups({ ...base, changedField: "impact", run }),
		).toBeNull();
	});
});
