import { afterEach, describe, expect, it } from "vitest";
import type { SnHttpClient } from "./api";
import { setHttpClient } from "./api";
import { loadGlideForm } from "./load";

afterEach(() => setHttpClient(null));

/* Canonical GraphQL response body for a form round-trip */
const FORM_GQL = {
	data: {
		GlideLayout_Query: {
			formLayout: {
				baseTable: "incident",
				table: "incident",
				sysId: "abc123",
				isValidRecord: true,
				canReadRecord: true,
				lastErrorMessage: "",
				encodedRecord: "enc=1",
				recordMetadata: { modCount: 5 },
				formMessages: [{ type: "info", message: "Test message" }],
				fieldMessages: [],
				sectionLayout: [],
				recordValues: [
					{
						name: "short_description",
						value: "Something broke",
						displayValue: "Something broke",
						valuesList: [],
					},
					{
						name: "active",
						value: "true",
						displayValue: "true",
						valuesList: [],
					},
				],
				elementsData: [
					{
						name: "short_description",
						dictionary: {
							type: "string",
							name: "short_description",
							label: "Short description",
							fieldHint: "",
							canWrite: true,
							canRead: true,
							canCreate: true,
							internalType: "string",
							isMandatory: false,
							sys_readonly: false,
							attributes: [],
							scope: "global",
							schemaTableName: "incident",
							maxLength: 160,
						},
					},
					{
						name: "active",
						dictionary: {
							type: "boolean",
							name: "active",
							label: "Active",
							fieldHint: "",
							canWrite: true,
							canRead: true,
							canCreate: true,
							internalType: "boolean",
							isMandatory: false,
							sys_readonly: false,
							attributes: [],
							scope: "global",
							schemaTableName: "incident",
							maxLength: 40,
						},
					},
				],
			},
		},
		GlideDataLookupQuery_Query: {
			dataLookup: {
				fields: [{ name: "priority", definitionSysId: "def-001" }],
			},
		},
	},
};

function makeClient(gqlBody: unknown): SnHttpClient {
	// Simulate sn-http-request: wraps the parsed response body in { data: ... }
	return { request: async () => ({ data: gqlBody }) };
}

describe("loadGlideForm — orchestration", () => {
	it("returns a JSON Schema derived from the layout", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident", "abc123");
		expect(result.schema.type).toBe("object");
		expect(result.schema.properties?.short_description).toMatchObject({
			type: "string",
			title: "Short description",
		});
	});

	it("returns a UISchema with layout sections", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident");
		expect(result.ui).toBeDefined();
		expect(result.ui.layout?.sections).toEqual([]);
	});

	it("coerces record values into typed data", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident", "abc123");
		expect(result.data.short_description).toBe("Something broke");
		expect(result.data.active).toBe(true);
	});

	it("indexes non-empty display values", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident", "abc123");
		expect(result.displayValues.short_description).toBe("Something broke");
	});

	it("populates meta from the layout fields", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident", "abc123");
		expect(result.meta).toEqual({
			sysId: "abc123",
			modCount: 5,
			baseTable: "incident",
			canRead: true,
			isValid: true,
			lastErrorMessage: "",
			encodedRecord: "enc=1",
		});
	});

	it("returns formMessages from the layout", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident");
		expect(result.formMessages).toHaveLength(1);
		expect(result.formMessages[0].message).toBe("Test message");
	});

	it("returns fieldMessages from the layout", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident");
		expect(result.fieldMessages).toEqual([]);
	});

	it("returns dataLookupFields from the sibling query", async () => {
		setHttpClient(makeClient(FORM_GQL));
		const result = await loadGlideForm("incident");
		expect(result.dataLookupFields).toHaveLength(1);
		expect((result.dataLookupFields[0] as any).name).toBe("priority");
	});

	it("defaults encodedRecord to empty string when absent from layout", async () => {
		const bodyWithoutEncoded = {
			data: {
				GlideLayout_Query: {
					formLayout: {
						...(FORM_GQL as any).data.GlideLayout_Query.formLayout,
						encodedRecord: undefined,
					},
				},
				GlideDataLookupQuery_Query: { dataLookup: { fields: [] } },
			},
		};
		setHttpClient(makeClient(bodyWithoutEncoded));
		const result = await loadGlideForm("incident");
		expect(result.meta.encodedRecord).toBe("");
	});

	it("defaults formMessages and fieldMessages to [] when null in layout", async () => {
		const body = {
			data: {
				GlideLayout_Query: {
					formLayout: {
						...(FORM_GQL as any).data.GlideLayout_Query.formLayout,
						formMessages: null,
						fieldMessages: null,
					},
				},
				GlideDataLookupQuery_Query: { dataLookup: { fields: [] } },
			},
		};
		setHttpClient(makeClient(body));
		const result = await loadGlideForm("incident");
		expect(result.formMessages).toEqual([]);
		expect(result.fieldMessages).toEqual([]);
	});

	it("defaults modCount to 0 when recordMetadata is absent", async () => {
		const bodyNoMeta = {
			data: {
				GlideLayout_Query: {
					formLayout: {
						...(FORM_GQL as any).data.GlideLayout_Query.formLayout,
						recordMetadata: null,
					},
				},
				GlideDataLookupQuery_Query: { dataLookup: { fields: [] } },
			},
		};
		setHttpClient(makeClient(bodyNoMeta));
		const result = await loadGlideForm("incident");
		expect(result.meta.modCount).toBe(0);
	});
});
