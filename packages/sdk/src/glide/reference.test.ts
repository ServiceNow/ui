import { describe, expect, it } from "vitest";
import type { SnHttpClient } from "./api";
import {
	DEPENDENT_KEYWORD,
	getDependentField,
	getReferenceExtension,
	getReferenceQueryParams,
	getReferenceSelection,
	getReferenceTarget,
	lookupReferences,
	REFERENCE_KEYWORD,
	type ReferenceQueryParams,
	serializeReferenceChanges,
	toReferenceOption,
} from "./reference";
import type { ReferenceDataRecord } from "./types";

/* ─── getReferenceExtension ─── */

describe("getReferenceExtension", () => {
	it("returns the extension object for a reference schema", () => {
		const schema = {
			[REFERENCE_KEYWORD]: { table: "sys_user", displayField: "name" },
		} as any;
		expect(getReferenceExtension(schema)).toEqual({
			table: "sys_user",
			displayField: "name",
		});
	});
	it("returns null when the keyword is absent", () => {
		expect(getReferenceExtension({ type: "string" })).toBeNull();
	});
	it("returns null for a null/undefined schema", () => {
		expect(getReferenceExtension(null as any)).toBeNull();
	});
});

/* ─── getReferenceTarget ─── */

describe("getReferenceTarget", () => {
	it("returns the target table and display field", () => {
		const schema = {
			[REFERENCE_KEYWORD]: { table: "sys_user", displayField: "user_name" },
		} as any;
		expect(getReferenceTarget(schema)).toEqual({
			table: "sys_user",
			displayField: "user_name",
		});
	});
	it("defaults displayField to 'name' when absent", () => {
		const schema = { [REFERENCE_KEYWORD]: { table: "sys_user" } } as any;
		expect(getReferenceTarget(schema)?.displayField).toBe("name");
	});
	it("returns null for a non-reference schema", () => {
		expect(getReferenceTarget({ type: "string" })).toBeNull();
	});
});

/* ─── getReferenceSelection ─── */

describe("getReferenceSelection", () => {
	it("pairs sysId with the provided displayValue as label", () => {
		expect(getReferenceSelection("abc123", "Abel Tuter")).toEqual({
			value: "abc123",
			label: "Abel Tuter",
		});
	});
	it("falls back to the sysId as label when displayValue is absent", () => {
		expect(getReferenceSelection("abc123")).toEqual({
			value: "abc123",
			label: "abc123",
		});
	});
	it("returns null for a null value", () => {
		expect(getReferenceSelection(null)).toBeNull();
	});
	it("returns null for an empty string value", () => {
		expect(getReferenceSelection("")).toBeNull();
	});
});

/* ─── getReferenceQueryParams ─── */

describe("getReferenceQueryParams", () => {
	it("seeds referenceKey from the target's displayField", () => {
		const schema = {
			[REFERENCE_KEYWORD]: { table: "sys_user", displayField: "user_name" },
		} as any;
		expect(getReferenceQueryParams(schema).referenceKey).toBe("user_name");
	});
	it("merges caller overrides over defaults", () => {
		const schema = { [REFERENCE_KEYWORD]: { table: "sys_user" } } as any;
		expect(
			getReferenceQueryParams(schema, { ignoreRefQual: true }).ignoreRefQual,
		).toBe(true);
	});
	it("strips undefined override keys", () => {
		const schema = { [REFERENCE_KEYWORD]: { table: "sys_user" } } as any;
		const params = getReferenceQueryParams(schema, {
			ignoreRefQual: undefined,
		});
		expect("ignoreRefQual" in params).toBe(false);
	});
});

/* ─── getDependentField ─── */

describe("getDependentField", () => {
	it("returns the controlling field name", () => {
		const schema = { [DEPENDENT_KEYWORD]: { field: "category" } } as any;
		expect(getDependentField(schema)).toBe("category");
	});
	it("returns null when the keyword is absent", () => {
		expect(getDependentField({ type: "string" })).toBeNull();
	});
	it("returns null for an empty string field", () => {
		expect(
			getDependentField({ [DEPENDENT_KEYWORD]: { field: "" } } as any),
		).toBeNull();
	});
	it("returns null for a null schema", () => {
		expect(getDependentField(null as any)).toBeNull();
	});
});

/* ─── serializeReferenceChanges ─── */

describe("serializeReferenceChanges", () => {
	it("serializes field values to a JSON string", () => {
		const result = serializeReferenceChanges({
			category: "software",
			urgency: "1",
		});
		expect(JSON.parse(result as string)).toEqual({
			category: "software",
			urgency: "1",
		});
	});
	it("omits null / undefined values", () => {
		const result = serializeReferenceChanges({
			a: null,
			b: undefined,
			c: "val",
		});
		expect(JSON.parse(result as string)).toEqual({ c: "val" });
	});
	it("keeps empty string values (cleared field must reach the server)", () => {
		expect(
			JSON.parse(serializeReferenceChanges({ field: "" }) as string),
		).toEqual({
			field: "",
		});
	});
	it("coerces non-string values to strings", () => {
		expect(
			JSON.parse(serializeReferenceChanges({ count: 3 } as any) as string),
		).toEqual({ count: "3" });
	});
	it("returns undefined for an empty data object", () => {
		expect(serializeReferenceChanges({})).toBeUndefined();
	});
	it("returns undefined for undefined input", () => {
		expect(serializeReferenceChanges(undefined)).toBeUndefined();
	});
});

/* ─── toReferenceOption ─── */

describe("toReferenceOption", () => {
	it("maps a reference record to a normalized option", () => {
		const record: ReferenceDataRecord = {
			sysId: "abc123",
			referenceKeyValue: "Abel Tuter",
			referenceData: [{ key: "email", value: "abel@example.com" }],
		};
		expect(toReferenceOption(record)).toEqual({
			value: "abc123",
			label: "Abel Tuter",
			fields: { email: "abel@example.com" },
		});
	});
	it("handles an empty referenceData array", () => {
		const record: ReferenceDataRecord = {
			sysId: "xyz",
			referenceKeyValue: "Name",
			referenceData: [],
		};
		expect(toReferenceOption(record)).toEqual({
			value: "xyz",
			label: "Name",
			fields: {},
		});
	});

	it("handles null referenceData gracefully", () => {
		const record: ReferenceDataRecord = {
			sysId: "abc",
			referenceKeyValue: "Name",
			referenceData: null as any,
		};
		expect(toReferenceOption(record)).toEqual({
			value: "abc",
			label: "Name",
			fields: {},
		});
	});
});

/* ─── lookupReferences (injected retriever) ─── */

describe("lookupReferences", () => {
	it("calls the API and maps results to ReferenceOption[]", async () => {
		const fakeClient: SnHttpClient = {
			// Simulate sn-http-request: wraps the GQL body in { data: ... }
			request: async () => ({
				data: {
					data: {
						GlideLayout_Query: {
							referenceDataRetriever: {
								totalCount: 1,
								recentCount: 0,
								matchesCount: 1,
								referenceRecentDataList: [],
								referenceDataList: [
									{
										sysId: "abc",
										referenceKeyValue: "Test User",
										referenceData: [
											{ key: "email", value: "test@example.com" },
										],
									},
								],
							},
						},
					},
				},
			}),
		};

		const results = await lookupReferences({
			table: "incident",
			field: "caller_id",
			chars: "Test",
			instance: { httpClient: fakeClient },
		});

		expect(results).toHaveLength(1);
		expect(results[0]).toEqual({
			value: "abc",
			label: "Test User",
			fields: { email: "test@example.com" },
		});
	});

	describe("recent selections", () => {
		const record = (sysId: string, label: string) => ({
			sysId,
			referenceKeyValue: label,
			referenceData: [],
		});

		const lookupWith = (
			referenceRecentDataList: ReferenceDataRecord[],
			referenceDataList: ReferenceDataRecord[],
			params?: ReferenceQueryParams,
		) =>
			lookupReferences({
				params,
				table: "sys_user",
				field: "company",
				chars: "ACME Af",
				instance: {
					httpClient: {
						request: async () => ({
							data: {
								data: {
									GlideLayout_Query: {
										referenceDataRetriever: {
											totalCount:
												referenceRecentDataList.length +
												referenceDataList.length,
											recentCount: referenceRecentDataList.length,
											matchesCount: referenceDataList.length,
											referenceRecentDataList,
											referenceDataList,
										},
									},
								},
							},
						}),
					},
				},
			});

		it("returns a matching record that is only in the recent list", async () => {
			const results = await lookupWith([record("africa", "ACME Africa")], []);

			expect(results.map((option) => option.label)).toEqual(["ACME Africa"]);
		});

		it("keeps display-value order when a recent selection is merged in", async () => {
			const results = await lookupWith(
				[record("south", "ACME South America")],
				[record("africa", "ACME Africa"), record("americas", "ACME Americas")],
			);

			expect(results.map((option) => option.label)).toEqual([
				"ACME Africa",
				"ACME Americas",
				"ACME South America",
			]);
		});

		it("puts recent selections first when ordering by display value is off", async () => {
			const results = await lookupWith(
				[record("south", "ACME South America")],
				[record("africa", "ACME Africa")],
				{ orderByDisplayColumn: false },
			);

			expect(results.map((option) => option.label)).toEqual([
				"ACME South America",
				"ACME Africa",
			]);
		});

		it("lists a record once when both lists contain it", async () => {
			const results = await lookupWith(
				[record("africa", "ACME Africa")],
				[record("africa", "ACME Africa"), record("americas", "ACME Americas")],
			);

			expect(results.map((option) => option.value)).toEqual([
				"africa",
				"americas",
			]);
		});
	});
});
