import { afterEach, describe, expect, it } from "vitest";
import type { SnHttpClient } from "./api";
import { setHttpClient } from "./api";
import { loadGlideList } from "./list";

afterEach(() => setHttpClient(null));

const LIST_GQL = {
	data: {
		GlideListLayout_Query: {
			getListLayout: {
				tableLabel: "Incidents",
				allColumns: [
					{
						columnName: "number",
						internalType: "string",
						columnData: {
							label: "Number",
							fullLabel: "Number",
							internalType: "string",
							isSortable: true,
							isGroupable: false,
							referenceDisplayName: "",
							tableName: "incident",
						},
					},
				],
				layoutQuery: {
					table: "incident",
					count: 42,
					orderByColumn: "number",
					orderByIsDescending: false,
					queryRows: [
						{
							uniqueId: "row1",
							className: "incident",
							displayValue: "INC0001",
							rowData: [
								{
									columnName: "number",
									columnData: {
										displayValue: "INC0001",
										value: "INC0001",
										recordClassName: "incident",
										referenceKeySysId: null,
									},
								},
							],
						},
					],
				},
			},
		},
	},
};

describe("loadGlideList — thin wrapper over fetchRecordList", () => {
	it("passes table as the first positional arg to the underlying API", async () => {
		let capturedTable: string | undefined;
		const client: SnHttpClient = {
			request: async (_url, _method, opts) => {
				capturedTable = (opts as any).data?.variables?.table;
				return { data: LIST_GQL };
			},
		};
		setHttpClient(client);
		await loadGlideList("incident");
		expect(capturedTable).toBe("incident");
	});

	it("passes options (fields, query, limit) through to the API", async () => {
		let capturedVars: Record<string, unknown> | undefined;
		const client: SnHttpClient = {
			request: async (_url, _method, opts) => {
				capturedVars = (opts as any).data?.variables;
				return { data: LIST_GQL };
			},
		};
		setHttpClient(client);
		await loadGlideList("incident", {
			fields: ["number", "short_description"],
			query: "active=true",
			limit: 10,
		});
		expect(capturedVars?.columns).toBe("number,short_description");
		expect(capturedVars?.query).toBe("active=true");
		expect(capturedVars?.limit).toBe(10);
	});

	it("returns the RecordListResult unchanged", async () => {
		setHttpClient({ request: async () => ({ data: LIST_GQL }) });
		const result = await loadGlideList("incident");
		expect(result.records).toHaveLength(1);
		expect(result.records[0].sysId).toBe("row1");
		expect(result.total).toBe(42);
		expect(result.tableLabel).toBe("Incidents");
		expect(result.columns[0].name).toBe("number");
		expect(result.defaultSort).toEqual({ field: "number", dir: "asc" });
	});
});
