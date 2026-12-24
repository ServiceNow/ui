import { describe, expect, it, vi } from "vitest";
import {
	deleteRecord,
	executeFormAction,
	fetchAttachment,
	fetchAvailableColumns,
	fetchChoiceData,
	fetchChoiceDataBatch,
	fetchFormActions,
	fetchFormData,
	fetchFormLayout,
	fetchListFilterChoiceOptions,
	fetchListFilterChoiceOptionsBatch,
	fetchRecordList,
	fetchReferenceData,
	fetchTableChoiceOptions,
	fetchTableChoiceOptionsBatch,
	insertRecord,
	runDataLookup,
	type SnHttpClient,
	type SnHttpResponse,
	saveListColumns,
	serializeFormFields,
	updateRecord,
} from "./api";
import { GlideWriteFailure } from "./errors";
import { SESSION_MESSAGE_HEADERS } from "./messages";
import {
	NOW_UI_FORM_OPERATION_NAME,
	SN_CHOICE_DATA_BATCH_OPERATION_NAME,
	SN_CHOICE_DATA_OPERATION_NAME,
	SN_FIELD_NAME_LIST_OPERATION_NAME,
	SN_RECORD_LIST_GROUPED_OPERATION_NAME,
	SN_RECORD_LIST_OPERATION_NAME,
	SN_REFERENCE_DATA_OPERATION_NAME,
	SN_USER_LANGUAGE_OPERATION_NAME,
} from "./queries";

const snHttpFactory = vi.fn(() => ({
	request: vi.fn(async () => ({
		data: {
			data: { GlideDataLookupQuery_Query: { dataLookup: { fields: [] } } },
		},
	})),
}));
vi.mock("sn-http-request", () => ({ snHttpFactory }));

/* ─── helpers ─────────────────────────────────────────────────────────── */

/**
 * sn-http-request follows axios conventions: the HTTP response body lives
 * under `response.data`. All fake clients here simulate this by wrapping
 * whatever the server would return in `{ data: <body> }`.
 */
function fakeClient(body: unknown): {
	client: SnHttpClient;
	calls: { url: string; method: string; opts: unknown }[];
} {
	const calls: { url: string; method: string; opts: unknown }[] = [];
	const client: SnHttpClient = {
		request: async (url, method, opts) => {
			calls.push({ url, method, opts });
			// Simulate sn-http-request: wraps the parsed response in { data: ... }
			return { data: body };
		},
	};
	return { client, calls };
}

/**
 * Answers `sys_choice` with `rows`, the user-language query with `language`,
 * and any other GraphQL call with `graphql`. Records every call.
 */
function choiceClient(
	rows: unknown[],
	language = "en",
	graphql: unknown = { data: {} },
): {
	client: SnHttpClient;
	calls: { url: string; method: string; opts: any }[];
} {
	const calls: { url: string; method: string; opts: any }[] = [];
	const client: SnHttpClient = {
		request: async (url, method, opts) => {
			calls.push({ url, method, opts });
			if (url === "/api/now/table/sys_choice") {
				return { data: { result: rows } };
			}
			if (
				(opts as any)?.data?.operationName === SN_USER_LANGUAGE_OPERATION_NAME
			) {
				return {
					data: { data: { GlideDomain_Query: { user: { language } } } },
				};
			}
			return { data: graphql };
		},
	};
	return { client, calls };
}

const operationOf = (call: { url: string; opts: any }) =>
	call.opts?.data?.operationName ?? call.url;

/* Canonical GraphQL response body for a form-layout round-trip */
const FORM_GQL: object = {
	data: {
		GlideLayout_Query: {
			formLayout: {
				baseTable: "incident",
				table: "incident",
				sysId: "abc123",
				isValidRecord: true,
				canReadRecord: true,
				lastErrorMessage: "",
				encodedRecord: "",
				recordMetadata: { modCount: 2 },
				formMessages: [],
				fieldMessages: [],
				sectionLayout: [],
				recordValues: [],
				elementsData: [],
			},
		},
		GlideDataLookupQuery_Query: { dataLookup: { fields: [] } },
	},
};

/* ─── fetchFormData ─── */

describe("fetchFormData — request building", () => {
	it("POSTs to /api/now/graphql", async () => {
		const { client, calls } = fakeClient(FORM_GQL);
		await fetchFormData({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/graphql");
		expect(calls[0].method).toBe("POST");
	});

	it("sends the correct operation name", async () => {
		const { client, calls } = fakeClient(FORM_GQL);
		await fetchFormData({
			table: "incident",
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).data.operationName).toBe(
			NOW_UI_FORM_OPERATION_NAME,
		);
	});

	it("maps variables to defaults when optional fields are omitted", async () => {
		const { client, calls } = fakeClient(FORM_GQL);
		await fetchFormData({
			table: "incident",
			instance: { httpClient: client },
		});
		const vars = (calls[0].opts as any).data.variables;
		expect(vars.table).toBe("incident");
		// New record: both the layout and the actions sub-query get "-1".
		expect(vars.layoutSysId).toBe("-1");
		expect(vars.sysId).toBe("-1");
		expect(vars.encodedRecord).toBe("");
		expect(vars.view).toBe("default");
	});

	/**
	 * Verified on an instance: an empty layout sysId loads an empty, invalid form
	 * with no fields, and only "-1" loads the create form with its defaults. So
	 * every way of saying "new record" has to reach the server as "-1".
	 */
	it("sends every new-record sentinel as -1", async () => {
		for (const sysId of [undefined, "", "-1"]) {
			const { client, calls } = fakeClient(FORM_GQL);
			await fetchFormData({
				table: "incident",
				sysId,
				instance: { httpClient: client },
			});
			const vars = (calls[0].opts as any).data.variables;
			expect(vars.layoutSysId).toBe("-1");
			expect(vars.sysId).toBe("-1");
		}
	});

	it("sends explicit optional variables when provided", async () => {
		const { client, calls } = fakeClient(FORM_GQL);
		await fetchFormData({
			table: "incident",
			sysId: "abc",
			view: "mobile",
			instance: { httpClient: client },
		});
		const vars = (calls[0].opts as any).data.variables;
		// Existing record: both the layout and the actions sub-query use the id.
		expect(vars.layoutSysId).toBe("abc");
		expect(vars.sysId).toBe("abc");
		expect(vars.view).toBe("mobile");
	});
});

describe("fetchFormData — response mapping", () => {
	it("returns the formLayout and dataLookupFields", async () => {
		const { client } = fakeClient(FORM_GQL);
		const result = await fetchFormData({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.layout.table).toBe("incident");
		expect(result.dataLookupFields).toEqual([]);
	});

	it("returns actions=null when the uiActions backend is absent", async () => {
		const { client } = fakeClient(FORM_GQL);
		const result = await fetchFormData({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.actions).toBeNull();
	});

	it("parses combined uiActions (client actions filtered) in the same round-trip", async () => {
		const { client, calls } = fakeClient({
			data: {
				...(FORM_GQL as { data: object }).data,
				GlideUIAction_Query: {
					uiActions: {
						formButtons: [
							{
								sysId: "a1",
								label: "Assign to me",
								name: "ws_assign_incident_to_me",
								order: 10,
								style: "unstyled",
								hasClientScript: false,
							},
							{
								sysId: "a2",
								label: "Resolve",
								name: "resolve_incident",
								order: 100,
								style: "unstyled",
								hasClientScript: true,
							},
						],
						formMenuItems: [],
					},
				},
			},
		});
		const result = await fetchFormData({
			table: "incident",
			sysId: "abc",
			instance: { httpClient: client },
		});
		// Single HTTP request for layout + actions.
		expect(calls).toHaveLength(1);
		// Client action (Resolve) filtered out; server action survives.
		expect(result.actions?.buttons.map((a) => a.actionName)).toEqual([
			"ws_assign_incident_to_me",
		]);
	});

	it("throws when the response contains GraphQL errors", async () => {
		const { client } = fakeClient({ errors: [{ message: "Some error" }] });
		await expect(
			fetchFormData({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow("GraphQL error");
	});

	it("throws when formLayout is missing from the response", async () => {
		const { client } = fakeClient({ data: { GlideLayout_Query: {} } });
		await expect(
			fetchFormData({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow("missing formLayout");
	});
});

describe("fetchFormData — FieldUndefined retry", () => {
	it("retries once, omitting the flagged optional field", async () => {
		let calls = 0;
		const client: SnHttpClient = {
			request: async () => {
				calls++;
				if (calls === 1) {
					// First call: server rejects readOnlyOption as undefined
					return {
						data: {
							errors: [{ message: "FieldUndefined: readOnlyOption somewhere" }],
						},
					};
				}
				// Second call: succeeds after dropping readOnlyOption
				return { data: FORM_GQL };
			},
		};
		const result = await fetchFormData({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(calls).toBe(2);
		expect(result.layout.table).toBe("incident");
	});

	it("does NOT retry on a non-FieldUndefined GraphQL error", async () => {
		let calls = 0;
		const client: SnHttpClient = {
			request: async () => {
				calls++;
				return { data: { errors: [{ message: "Unauthorized" }] } };
			},
		};
		await expect(
			fetchFormData({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow("GraphQL error");
		expect(calls).toBe(1);
	});
});

describe("fetchFormLayout", () => {
	it("returns just the formLayout (thin wrapper)", async () => {
		const { client } = fakeClient(FORM_GQL);
		const layout = await fetchFormLayout({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(layout.table).toBe("incident");
	});
});

/* ─── updateRecord ─── */

describe("updateRecord", () => {
	it("PUTs to the correct REST endpoint", async () => {
		const { client, calls } = fakeClient({});
		await updateRecord({
			table: "incident",
			sysId: "abc123",
			payload: { short_description: "test" },
			instance: { httpClient: client },
		});
		await updateRecord({
			table: "incident",
			sysId: "abc123",
			payload: { short_description: "Test" },
			instance: { httpClient: client },
		});
		expect(calls[1].url).toBe("/api/now/ui/glideRecord/incident/abc123");
		expect(calls[1].method).toBe("PUT");
		expect((calls[1].opts as any).data).toEqual({
			short_description: "Test",
		});
	});

	it("URL-encodes special characters in table and sysId", async () => {
		const { client, calls } = fakeClient({});
		await updateRecord({
			table: "my table",
			sysId: "id/slash",
			payload: {},
			instance: { httpClient: client },
		});
		expect(calls[0].url).toContain("my%20table");
		expect(calls[0].url).toContain("id%2Fslash");
	});
});

describe("updateRecord result", () => {
	it("resolves the same { record, messages } shape as insertRecord", async () => {
		const { client } = fakeClient({ result: { sys_id: "abc", impact: "1" } });
		expect(
			await updateRecord({
				table: "incident",
				sysId: "abc",
				payload: {},
				instance: { httpClient: client },
			}),
		).toEqual({ record: { sys_id: "abc", impact: "1" }, messages: [] });
	});
});

/* ─── insertRecord ─── */

describe("insertRecord", () => {
	it("POSTs to the collection endpoint and returns the created record", async () => {
		const { client, calls } = fakeClient({
			result: { sys_id: "new1", number: "INC0010099" },
		});
		const created = await insertRecord({
			table: "incident",
			payload: { short_description: "New" },
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/ui/glideRecord/incident");
		expect(calls[0].method).toBe("POST");
		expect((calls[0].opts as any).data).toEqual({ short_description: "New" });
		expect(created.record.sys_id).toBe("new1");
	});

	it("URL-encodes the table name", async () => {
		const { client, calls } = fakeClient({ result: { sys_id: "x" } });
		await insertRecord({
			table: "my table",
			payload: {},
			instance: { httpClient: client },
		});
		expect(calls[0].url).toContain("my%20table");
	});

	it("returns an empty record when the server omits a result", async () => {
		const { client } = fakeClient({});
		expect(
			await insertRecord({
				table: "incident",
				payload: {},
				instance: { httpClient: client },
			}),
		).toEqual({
			record: {},
			messages: [],
		});
	});
});

/* ─── deleteRecord ─── */

describe("deleteRecord", () => {
	it("DELETEs the correct REST endpoint", async () => {
		const { client, calls } = fakeClient({});
		await deleteRecord({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
		await deleteRecord({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/ui/glideRecord/incident/abc123");
		expect(calls[0].method).toBe("DELETE");
	});

	it("resolves { messages }", async () => {
		const { client } = fakeClient({});
		expect(
			await deleteRecord({
				table: "incident",
				sysId: "abc123",
				instance: { httpClient: client },
			}),
		).toEqual({ messages: [] });
	});

	it("URL-encodes special characters", async () => {
		const { client, calls } = fakeClient({});
		await deleteRecord({
			table: "my table",
			sysId: "id/slash",
			instance: { httpClient: client },
		});
		expect(calls[0].url).toContain("my%20table");
		expect(calls[0].url).toContain("id%2Fslash");
	});
});

/* ─── fetchFormActions ─── */

describe("fetchFormActions", () => {
	it("maps the uiActions backend (formButtons → buttons, formMenuItems → contextMenu) and filters client actions", async () => {
		const { client } = fakeClient({
			data: {
				GlideUIAction_Query: {
					uiActions: {
						formButtons: [
							{
								sysId: "a1",
								label: "Resolve",
								name: "resolve_incident",
								order: 100,
								style: "destructive",
								hasClientScript: false,
								hint: "Resolve it",
							},
							{
								sysId: "a2",
								label: "Client Action",
								name: "client_thing",
								order: 200,
								style: null,
								hasClientScript: true,
							},
						],
						formMenuItems: [
							{
								sysId: "m1",
								label: "Delete",
								name: "sysverb_ws_delete",
								order: 1,
								style: "destructive",
								hasClientScript: false,
							},
							{
								sysId: "m2",
								label: "Client Menu Item",
								name: "client_menu",
								order: 2,
								hasClientScript: true,
							},
						],
					},
				},
			},
		});
		const result = await fetchFormActions({
			table: "incident",
			sysId: "abc",
			instance: { httpClient: client },
		});
		// label → name (display), name → actionName (verb); client actions filtered out.
		expect(result.buttons).toEqual([
			{
				id: "a1",
				name: "Resolve",
				actionName: "resolve_incident",
				order: 100,
				hint: "Resolve it",
				formStyle: "destructive",
			},
		]);
		expect(result.contextMenu).toHaveLength(1);
		expect(result.contextMenu[0].actionName).toBe("sysverb_ws_delete");
		expect(result.links).toHaveLength(0);
	});

	it("falls back to the Lit getFormActions backend when uiActions is absent", async () => {
		const bodies = [
			{ data: { GlideUIAction_Query: { uiActions: null } } },
			{
				data: {
					GlideLitActions_Query: {
						getFormActions: {
							buttons: [
								{
									id: "b1",
									name: "Resolve",
									actionName: "resolve_incident",
									order: 1,
									isClient: false,
									variant: "primary",
								},
							],
							contextMenuItems: [],
							relatedLinks: [
								{ id: "l1", name: "Link", actionName: "open_link", order: 2 },
							],
						},
					},
				},
			},
		];
		let i = 0;
		const client: SnHttpClient = {
			request: async () => ({ data: bodies[i++] }),
		};
		const result = await fetchFormActions({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.buttons.map((a) => a.actionName)).toEqual([
			"resolve_incident",
		]);
		// Lit shape: `name` is the display label.
		expect(result.buttons[0].name).toBe("Resolve");
		expect(result.links).toHaveLength(1);
	});

	it("sends -1 as the sysId for a new record (matches the execute path)", async () => {
		const { client, calls } = fakeClient({
			data: { GlideUIAction_Query: { uiActions: { formButtons: [] } } },
		});
		await fetchFormActions({
			table: "incident",
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).data.variables.sysId).toBe("-1");
	});

	it("returns empty when neither backend has data and there's no error", async () => {
		const { client } = fakeClient({ data: {} });
		const result = await fetchFormActions({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result).toEqual({ buttons: [], links: [], contextMenu: [] });
	});

	it("throws when both backends error", async () => {
		const bodies = [
			{ data: {}, errors: [{ message: "no uiActions" }] },
			{ errors: [{ message: "no getFormActions" }] },
		];
		let i = 0;
		const client: SnHttpClient = {
			request: async () => ({ data: bodies[i++] }),
		};
		await expect(
			fetchFormActions({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow("no getFormActions");
	});
});

/* ─── executeFormAction ─── */

describe("executeFormAction", () => {
	it("POSTs the serialized record to the ui_action endpoint", async () => {
		const { client, calls } = fakeClient({ result: { operation: "update" } });
		const result = await executeFormAction({
			actionId: "act1",
			table: "incident",
			sysId: "abc123",
			fields: [{ name: "state", value: "6", displayValue: "Resolved" }],
			encodedRecord: "enc",
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/ui/ui_action/act1");
		expect(calls[0].method).toBe("POST");
		expect((calls[0].opts as any).params).toEqual({
			sysparm_table: "incident",
			sysparm_sys_id: "abc123",
		});
		expect((calls[0].opts as any).data.fields).toHaveLength(1);
		expect(result.operation).toBe("update");
	});

	it("sends -1 for a new record", async () => {
		const { client, calls } = fakeClient({ result: {} });
		await executeFormAction({
			actionId: "a",
			table: "incident",
			fields: [],
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).params.sysparm_sys_id).toBe("-1");
	});

	it("asks for the script's session messages and returns them", async () => {
		const { client, calls } = fakeClient({
			result: { record: { sys_id: "abc123", table: "incident" } },
			session: {
				notifications: [
					{ type: "error", text: "Select one as Assignment group" },
				],
			},
		});
		const result = await executeFormAction({
			actionId: "a",
			table: "incident",
			sysId: "abc123",
			fields: [],
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).headers).toEqual(SESSION_MESSAGE_HEADERS);
		expect(result.messages).toEqual([
			{ message: "Select one as Assignment group", level: "negative" },
		]);
	});

	it("puts a failed action's session messages on the error", async () => {
		const { client } = fakeClient({
			result: { status: "failure", error: { message: "Invalid update" } },
			session: { notifications: [{ type: "error", text: "Close notes" }] },
		});
		const error = await executeFormAction({
			actionId: "a",
			table: "incident",
			fields: [],
			instance: { httpClient: client },
		}).catch((err: unknown) => err);
		expect(error).toBeInstanceOf(GlideWriteFailure);
		expect((error as GlideWriteFailure).message).toBe("[ui] Invalid update");
		expect((error as GlideWriteFailure).glideError.serverMessages).toEqual([
			{ message: "Close notes", level: "negative" },
		]);
	});

	it("throws when the server reports a failure", async () => {
		const { client } = fakeClient({
			status: "failure",
			error: { message: "Not allowed" },
		});
		await expect(
			executeFormAction({
				actionId: "a",
				table: "incident",
				fields: [],
				instance: { httpClient: client },
			}),
		).rejects.toThrow("Not allowed");
	});

	it("throws when failure is nested in the result envelope (live shape)", async () => {
		// A live instance wraps the failure inside `result`:
		// {"result":{"error":{"message":"Invalid value on Update"},"status":"failure"}}
		const { client } = fakeClient({
			result: {
				status: "failure",
				error: {
					type: "ui_action_aborted",
					message: "Invalid value on Update",
				},
				fieldMessages: [],
			},
		});
		await expect(
			executeFormAction({
				actionId: "a",
				table: "incident",
				fields: [],
				instance: { httpClient: client },
			}),
		).rejects.toThrow("Invalid value on Update");
	});
});

/* ─── runDataLookup ─── */

describe("runDataLookup", () => {
	it("POSTs to /api/now/ui/datalookup/{definitionSysId}", async () => {
		const { client, calls } = fakeClient({ result: [] });
		await runDataLookup({
			definitionSysId: "def-123",
			table: "incident",
			fields: [{ name: "impact", value: "2", displayValue: "Medium" }],
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/ui/datalookup/def-123");
		expect(calls[0].method).toBe("POST");
	});

	it("uses -1 as sysparm_sys_id for new records", async () => {
		const { client, calls } = fakeClient({ result: [] });
		await runDataLookup({
			definitionSysId: "d",
			table: "incident",
			fields: [],
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).params.sysparm_sys_id).toBe("-1");
	});

	it("returns the result array", async () => {
		const { client } = fakeClient({
			result: [{ name: "priority", value: "3", displayValue: "Moderate" }],
		});
		const results = await runDataLookup({
			definitionSysId: "d",
			table: "incident",
			fields: [],
			instance: { httpClient: client },
		});
		expect(results).toHaveLength(1);
		expect(results[0].name).toBe("priority");
	});
});

/* ─── serializeFormFields ─── */

describe("serializeFormFields", () => {
	it("serializes data to {name, value, displayValue} tuples", () => {
		expect(
			serializeFormFields(
				{ name: "Abel", active: true },
				{ name: "Abel Tuter" },
			),
		).toEqual([
			{ name: "name", value: "Abel", displayValue: "Abel Tuter" },
			{ name: "active", value: "true", displayValue: "true" },
		]);
	});

	it("falls back to the coerced value as displayValue when not in the map", () => {
		expect(serializeFormFields({ x: "val" })[0].displayValue).toBe("val");
	});

	it("serializes null values as empty string", () => {
		expect(serializeFormFields({ field: null })[0].value).toBe("");
	});
});

/* ─── fetchChoiceData ─── */

describe("fetchChoiceData", () => {
	const CHOICE_GQL = {
		data: {
			GlideLayout_Query: {
				choiceDataRetriever: {
					choice: [
						{ value: "software", label: "Software" },
						{ value: "hardware", label: "Hardware" },
					],
				},
			},
		},
	};

	it("POSTs with the choice operation name", async () => {
		const { client, calls } = fakeClient(CHOICE_GQL);
		await fetchChoiceData({
			table: "incident",
			field: "subcategory",
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).data.operationName).toBe(
			SN_CHOICE_DATA_OPERATION_NAME,
		);
	});

	it("sends table, field, sysId, and serializedChanges as variables", async () => {
		const { client, calls } = fakeClient(CHOICE_GQL);
		await fetchChoiceData({
			table: "incident",
			field: "subcategory",
			sysId: "s1",
			serializedChanges: '{"category":"software"}',
			instance: { httpClient: client },
		});
		const vars = (calls[0].opts as any).data.variables;
		expect(vars.table).toBe("incident");
		expect(vars.field).toBe("subcategory");
		expect(vars.sysId).toBe("s1");
		expect(vars.serializedChanges).toBe('{"category":"software"}');
	});

	it("returns the choice array", async () => {
		const { client } = fakeClient(CHOICE_GQL);
		const choices = await fetchChoiceData({
			table: "incident",
			field: "subcategory",
			instance: { httpClient: client },
		});
		expect(choices).toHaveLength(2);
		expect(choices[0]).toEqual({ value: "software", label: "Software" });
	});

	it("throws on GraphQL errors", async () => {
		const { client } = fakeClient({ errors: [{ message: "bad" }] });
		await expect(
			fetchChoiceData({
				table: "t",
				field: "f",
				instance: { httpClient: client },
			}),
		).rejects.toThrow("GraphQL error");
	});

	it("throws when choiceDataRetriever is missing from response", async () => {
		const { client } = fakeClient({ data: { GlideLayout_Query: {} } });
		await expect(
			fetchChoiceData({
				table: "t",
				field: "f",
				instance: { httpClient: client },
			}),
		).rejects.toThrow("missing choiceDataRetriever");
	});
});

/* ─── fetchTableChoiceOptions ─── */

describe("fetchTableChoiceOptions", () => {
	it("GETs sys_choice scoped to the exact table and field, ordered by sequence", async () => {
		const { client, calls } = choiceClient([]);
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/table/sys_choice");
		expect(calls[0].method).toBe("GET");
		expect(calls[0].opts.params.sysparm_query).toBe(
			"name=incident^element=state^inactive=false^ORDERBYsequence",
		);
		expect(calls[0].opts.params.sysparm_fields).toBe(
			"element,value,label,language",
		);
	});

	it("looks up the user's language in the same round trip", async () => {
		const { client, calls } = choiceClient([]);
		await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(calls.map(operationOf)).toEqual([
			"/api/now/table/sys_choice",
			SN_USER_LANGUAGE_OPERATION_NAME,
		]);
	});

	it("keeps the user's translation of each choice, in sequence order", async () => {
		const { client } = choiceClient(
			[
				{ value: "1", label: "New", language: "en" },
				{ value: "1", label: "新規", language: "ja" },
				{ value: "2", label: "進行中", language: "ja" },
				{ value: "2", label: "In Progress", language: "en" },
				{ value: "7", label: "Closed", language: "en" },
			],
			"ja",
		);
		const options = await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(options).toEqual([
			{ value: "1", label: "新規" },
			{ value: "2", label: "進行中" },
			{ value: "7", label: "Closed" },
		]);
	});

	it("falls back to the en row when the user's language has no translation", async () => {
		const { client } = choiceClient(
			[
				{ value: "1", label: "新規", language: "ja" },
				{ value: "1", label: "New", language: "en" },
			],
			"fr",
		);
		const options = await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(options).toEqual([{ value: "1", label: "New" }]);
	});

	it("leaves out a choice that has only another language's row", async () => {
		const { client } = choiceClient([
			{ value: "HH.mm", label: "HH.mm (24 hour)", language: "en" },
			{ value: "hh.mm", label: "HH.mm (24 時間制)", language: "ja" },
		]);
		const options = await fetchTableChoiceOptions({
			table: "sys_user",
			field: "time_format",
			instance: { httpClient: client },
		});
		expect(options).toEqual([{ value: "HH.mm", label: "HH.mm (24 hour)" }]);
	});

	it("keeps a choice whose row has no language", async () => {
		const { client } = choiceClient([
			{ value: "1", label: "New", language: "" },
			{ value: "2", label: "In Progress" },
		]);
		const options = await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(options).toEqual([
			{ value: "1", label: "New" },
			{ value: "2", label: "In Progress" },
		]);
	});

	it("orders each choice by the row it keeps", async () => {
		const { client } = choiceClient([
			{ value: "HH:mm", label: "hh:mm (12 時間制)", language: "ja" },
			{ value: "HH:mm:ss", label: "hh:mm:ss (24 hour)", language: "en" },
			{ value: "HH:mm", label: "HH:mm (24 hour)", language: "en" },
		]);
		const options = await fetchTableChoiceOptions({
			table: "sys_user",
			field: "time_format",
			instance: { httpClient: client },
		});
		expect(options).toEqual([
			{ value: "HH:mm:ss", label: "hh:mm:ss (24 hour)" },
			{ value: "HH:mm", label: "HH:mm (24 hour)" },
		]);
	});

	it("uses en when the instance reports no language", async () => {
		const { client } = choiceClient(
			[
				{ value: "1", label: "新規", language: "ja" },
				{ value: "1", label: "New", language: "en" },
			],
			"",
		);
		const options = await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(options).toEqual([{ value: "1", label: "New" }]);
	});

	it.each([
		[
			"returns a GraphQL error",
			async () => ({ data: { errors: [{ message: "denied" }] } }),
		],
		["fails", async () => Promise.reject(new Error("network down"))],
	])("keeps the en translation when the language lookup %s", async (_, languageResponse) => {
		const rows = [
			{ element: "state", value: "1", label: "新規", language: "ja" },
			{ element: "state", value: "1", label: "New", language: "en" },
		];
		const client: SnHttpClient = {
			request: async (url) =>
				url === "/api/now/table/sys_choice"
					? { data: { result: rows } }
					: languageResponse(),
		};
		const options = await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(options).toEqual([{ value: "1", label: "New" }]);
	});

	it("maps result rows to {value, label}", async () => {
		const { client } = choiceClient([
			{ value: "1", label: "New" },
			{ value: "7", label: "Closed" },
		]);
		const options = await fetchTableChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(options).toEqual([
			{ value: "1", label: "New" },
			{ value: "7", label: "Closed" },
		]);
	});

	it("returns an empty array when the table has no choice-list override", async () => {
		const { client } = choiceClient([]);
		const options = await fetchTableChoiceOptions({
			table: "incident",
			field: "priority",
			instance: { httpClient: client },
		});
		expect(options).toEqual([]);
	});
});

/* ─── fetchListFilterChoiceOptions ─── */

describe("fetchListFilterChoiceOptions", () => {
	it("uses the table's own sys_choice override when it has one", async () => {
		// incident.state: task's generic list ("7 = Closed Skipped") would be
		// wrong here — incident overrides it ("7 = Closed"). The REST lookup
		// must win over the GraphQL fallback.
		const { client, calls } = choiceClient([{ value: "7", label: "Closed" }]);
		const options = await fetchListFilterChoiceOptions({
			table: "incident",
			field: "state",
			instance: { httpClient: client },
		});
		expect(options).toEqual([{ value: "7", label: "Closed" }]);
		expect(calls.map(operationOf)).not.toContain(SN_CHOICE_DATA_OPERATION_NAME);
	});

	it("falls back to fetchChoiceData when the table has no override", async () => {
		// incident.priority: only `task` defines it — sys_choice returns
		// nothing for name=incident, so this must fall back to the
		// declaring-table (GraphQL) list.
		const { client, calls } = choiceClient([], "en", {
			data: {
				GlideLayout_Query: {
					choiceDataRetriever: {
						choice: [{ value: "1", label: "1 - Critical" }],
					},
				},
			},
		});
		const options = await fetchListFilterChoiceOptions({
			table: "incident",
			field: "priority",
			instance: { httpClient: client },
		});
		expect(options).toEqual([{ value: "1", label: "1 - Critical" }]);
		expect(calls.map(operationOf)).toEqual([
			"/api/now/table/sys_choice",
			SN_USER_LANGUAGE_OPERATION_NAME,
			SN_CHOICE_DATA_OPERATION_NAME,
		]);
	});
});

/* ─── fetchTableChoiceOptionsBatch ─── */

describe("fetchTableChoiceOptionsBatch", () => {
	it("GETs sys_choice once for every field via elementIN, ordered by element then sequence", async () => {
		const { client, calls } = choiceClient([]);
		await fetchTableChoiceOptionsBatch({
			table: "incident",
			fields: ["state", "priority"],
			instance: { httpClient: client },
		});
		expect(calls.map(operationOf)).toEqual([
			"/api/now/table/sys_choice",
			SN_USER_LANGUAGE_OPERATION_NAME,
		]);
		expect(calls[0].method).toBe("GET");
		expect(calls[0].opts.params.sysparm_query).toBe(
			"name=incident^elementINstate,priority^inactive=false^ORDERBYelement^ORDERBYsequence",
		);
	});

	it("groups result rows by element", async () => {
		const { client } = choiceClient([
			{ element: "state", value: "1", label: "New" },
			{ element: "state", value: "7", label: "Closed" },
			{ element: "priority", value: "1", label: "1 - Critical" },
		]);
		const byField = await fetchTableChoiceOptionsBatch({
			table: "incident",
			fields: ["state", "priority", "category"],
			instance: { httpClient: client },
		});
		expect(byField).toEqual({
			state: [
				{ value: "1", label: "New" },
				{ value: "7", label: "Closed" },
			],
			priority: [{ value: "1", label: "1 - Critical" }],
			// A field with no override still gets a key, mapped to [] — same
			// per-field contract as fetchTableChoiceOptions.
			category: [],
		});
	});

	it("keeps the user's translation of each choice within each element", async () => {
		const { client } = choiceClient(
			[
				{
					element: "priority",
					value: "1",
					label: "1 - Critical",
					language: "en",
				},
				{ element: "priority", value: "1", label: "1 - 重大", language: "ja" },
				{ element: "state", value: "1", label: "New", language: "en" },
				{ element: "state", value: "1", label: "新規", language: "ja" },
			],
			"ja",
		);
		const byField = await fetchTableChoiceOptionsBatch({
			table: "incident",
			fields: ["state", "priority"],
			instance: { httpClient: client },
		});
		expect(byField).toEqual({
			state: [{ value: "1", label: "新規" }],
			priority: [{ value: "1", label: "1 - 重大" }],
		});
	});

	it("skips the request entirely for an empty field list", async () => {
		const { client, calls } = fakeClient({ result: [] });
		const byField = await fetchTableChoiceOptionsBatch({
			table: "incident",
			fields: [],
			instance: { httpClient: client },
		});
		expect(byField).toEqual({});
		expect(calls).toHaveLength(0);
	});
});

/* ─── fetchChoiceDataBatch ─── */

describe("fetchChoiceDataBatch", () => {
	it("POSTs a single GraphQL request aliasing one choiceDataRetriever per field", async () => {
		const { client, calls } = fakeClient({
			data: {
				GlideLayout_Query: {
					f0: { choice: [{ value: "software", label: "Software" }] },
					f1: { choice: [] },
				},
			},
		});
		const byField = await fetchChoiceDataBatch({
			table: "incident",
			fields: ["subcategory", "category"],
			instance: { httpClient: client },
		});
		expect(calls).toHaveLength(1);
		const data = (calls[0].opts as any).data;
		expect(data.variables.table).toBe("incident");
		expect(data.variables.field0).toBe("subcategory");
		expect(data.variables.field1).toBe("category");
		expect(byField).toEqual({
			subcategory: [{ value: "software", label: "Software" }],
			category: [],
		});
	});

	it("skips the request entirely for an empty field list", async () => {
		const { client, calls } = fakeClient({ data: { GlideLayout_Query: {} } });
		const byField = await fetchChoiceDataBatch({
			table: "incident",
			fields: [],
			instance: { httpClient: client },
		});
		expect(byField).toEqual({});
		expect(calls).toHaveLength(0);
	});

	it("throws on GraphQL errors", async () => {
		const { client } = fakeClient({ errors: [{ message: "bad" }] });
		await expect(
			fetchChoiceDataBatch({
				table: "t",
				fields: ["f"],
				instance: { httpClient: client },
			}),
		).rejects.toThrow("GraphQL error");
	});
});

/* ─── fetchListFilterChoiceOptionsBatch ─── */

describe("fetchListFilterChoiceOptionsBatch", () => {
	it("fires the sys_choice REST call and the GraphQL fallback concurrently for the full field set", async () => {
		// Neither branch waits on the other's result to decide what to ask for.
		const calls: { url: string; opts: unknown }[] = [];
		const client: SnHttpClient = {
			request: async (url, _method, opts) => {
				calls.push({ url, opts });
				if (url === "/api/now/table/sys_choice") {
					return {
						data: {
							result: [{ element: "state", value: "7", label: "Closed" }],
						},
					};
				}
				return {
					data: {
						data: {
							GlideLayout_Query: {
								f0: { choice: [{ value: "1", label: "1 - Critical" }] },
								f1: { choice: [] },
							},
						},
					},
				};
			},
		};
		await fetchListFilterChoiceOptionsBatch({
			table: "incident",
			fields: ["priority", "state"],
			instance: { httpClient: client },
		});
		expect(calls.map(operationOf)).toEqual([
			"/api/now/table/sys_choice",
			SN_USER_LANGUAGE_OPERATION_NAME,
			SN_CHOICE_DATA_BATCH_OPERATION_NAME,
		]);
		const graphqlCall = calls.find(
			(c) => operationOf(c) === SN_CHOICE_DATA_BATCH_OPERATION_NAME,
		);
		const vars = (graphqlCall?.opts as any).data.variables;
		// The GraphQL fallback is requested for every field, including `state` —
		// which turns out to have its own REST override — because at request
		// time neither call has resolved yet.
		expect(vars.field0).toBe("priority");
		expect(vars.field1).toBe("state");
	});

	it("prefers the table's own sys_choice override over the GraphQL fallback when both resolve", async () => {
		const client: SnHttpClient = {
			request: async (url) => {
				if (url === "/api/now/table/sys_choice") {
					return {
						data: {
							result: [{ element: "state", value: "7", label: "Closed" }],
						},
					};
				}
				// The declaring-table fallback disagrees (task's generic list) — the
				// REST override must win.
				return {
					data: {
						data: {
							GlideLayout_Query: {
								f0: { choice: [{ value: "7", label: "Closed Skipped" }] },
							},
						},
					},
				};
			},
		};
		const byField = await fetchListFilterChoiceOptionsBatch({
			table: "incident",
			fields: ["state"],
			instance: { httpClient: client },
		});
		expect(byField).toEqual({ state: [{ value: "7", label: "Closed" }] });
	});

	it("falls back to the GraphQL result for fields with no REST override", async () => {
		const client: SnHttpClient = {
			request: async (url) => {
				if (url === "/api/now/table/sys_choice") {
					// `state` has its own override; `priority` and `impact` don't.
					return {
						data: {
							result: [{ element: "state", value: "7", label: "Closed" }],
						},
					};
				}
				return {
					data: {
						data: {
							GlideLayout_Query: {
								f0: { choice: [{ value: "7", label: "Closed Skipped" }] },
								f1: { choice: [{ value: "1", label: "1 - Critical" }] },
								f2: { choice: [{ value: "1", label: "High" }] },
							},
						},
					},
				};
			},
		};
		const byField = await fetchListFilterChoiceOptionsBatch({
			table: "incident",
			fields: ["state", "priority", "impact"],
			instance: { httpClient: client },
		});
		expect(byField).toEqual({
			state: [{ value: "7", label: "Closed" }],
			priority: [{ value: "1", label: "1 - Critical" }],
			impact: [{ value: "1", label: "High" }],
		});
	});

	it("returns an empty map without any request for an empty field list", async () => {
		const { client, calls } = fakeClient({ result: [] });
		const byField = await fetchListFilterChoiceOptionsBatch({
			table: "incident",
			fields: [],
			instance: { httpClient: client },
		});
		expect(byField).toEqual({});
		expect(calls).toHaveLength(0);
	});
});

/* ─── fetchReferenceData ─── */

describe("fetchReferenceData", () => {
	const REF_GQL = {
		data: {
			GlideLayout_Query: {
				referenceDataRetriever: {
					totalCount: 1,
					recentCount: 0,
					matchesCount: 1,
					referenceRecentDataList: [],
					referenceDataList: [
						{
							sysId: "u1",
							referenceKeyValue: "Abel",
							referenceData: [],
						},
					],
				},
			},
		},
	};

	it("POSTs with the reference data operation name", async () => {
		const { client, calls } = fakeClient(REF_GQL);
		await fetchReferenceData({
			table: "incident",
			field: "caller_id",
			chars: "ab",
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).data.operationName).toBe(
			SN_REFERENCE_DATA_OPERATION_NAME,
		);
	});

	it("returns the referenceDataRetriever payload", async () => {
		const { client } = fakeClient(REF_GQL);
		const result = await fetchReferenceData({
			table: "incident",
			field: "caller_id",
			chars: "ab",
			instance: { httpClient: client },
		});
		expect(result.referenceDataList).toHaveLength(1);
	});

	it("throws on GraphQL errors", async () => {
		const { client } = fakeClient({ errors: [{ message: "bad" }] });
		await expect(
			fetchReferenceData({
				table: "t",
				field: "f",
				chars: "x",
				instance: { httpClient: client },
			}),
		).rejects.toThrow("GraphQL error");
	});

	it("throws when referenceDataRetriever is missing", async () => {
		const { client } = fakeClient({ data: { GlideLayout_Query: {} } });
		await expect(
			fetchReferenceData({
				table: "t",
				field: "f",
				chars: "x",
				instance: { httpClient: client },
			}),
		).rejects.toThrow("missing referenceDataRetriever");
	});
});

/* ─── fetchRecordList ─── */

describe("fetchRecordList", () => {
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
						count: 100,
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

	it("POSTs with the record list operation name (ungrouped)", async () => {
		const { client, calls } = fakeClient(LIST_GQL);
		await fetchRecordList({
			table: "incident",
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).data.operationName).toBe(
			SN_RECORD_LIST_OPERATION_NAME,
		);
	});

	it("uses the grouped operation when groupBy is set", async () => {
		const groupedGql = {
			data: {
				GlideListLayout_Query: {
					getListLayout: {
						tableLabel: "Incidents",
						allColumns: [],
						metadata: { isGrouped: true, groupedColumn: "state" },
						layoutQuery: {
							table: "incident",
							count: 10,
							groupCount: 3,
							orderByColumn: "number",
							orderByIsDescending: false,
							queryRows: [],
						},
					},
				},
			},
		};
		const { client, calls } = fakeClient(groupedGql);
		await fetchRecordList({
			table: "incident",
			groupBy: "state",
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).data.operationName).toBe(
			SN_RECORD_LIST_GROUPED_OPERATION_NAME,
		);
	});

	it("returns normalized records, columns, total, and appliedSort", async () => {
		const { client } = fakeClient(LIST_GQL);
		const result = await fetchRecordList({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.records).toHaveLength(1);
		expect(result.records[0].sysId).toBe("row1");
		expect(result.records[0].fields.number.value).toBe("INC0001");
		expect(result.total).toBe(100);
		expect(result.tableLabel).toBe("Incidents");
		expect(result.columns[0].name).toBe("number");
		expect(result.appliedSort).toEqual({ field: "number", dir: "asc" });
	});

	it("reports a reference column's target table and display field, and neither for other columns", async () => {
		const reference = {
			columnName: "assignment_group",
			internalType: "reference",
			columnData: {
				label: "Assignment group",
				fullLabel: "Assignment group",
				internalType: "reference",
				isSortable: true,
				isGroupable: true,
				referenceDisplayName: "name",
				tableName: "sys_user_group",
			},
		};
		const layout = LIST_GQL.data.GlideListLayout_Query.getListLayout;
		const { client } = fakeClient({
			data: {
				GlideListLayout_Query: {
					getListLayout: {
						...layout,
						allColumns: [...layout.allColumns, reference],
					},
				},
			},
		});
		const result = await fetchRecordList({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.columns[0]).toMatchObject({
			referenceTable: undefined,
			referenceDisplayField: undefined,
		});
		expect(result.columns[1]).toMatchObject({
			name: "assignment_group",
			referenceTable: "sys_user_group",
			referenceDisplayField: "name",
		});
	});

	it("folds an ORDERBY clause into the query when orderBy is specified", async () => {
		const { client, calls } = fakeClient(LIST_GQL);
		await fetchRecordList({
			table: "incident",
			query: "active=true",
			orderBy: "number",
			instance: { httpClient: client },
		});
		const vars = (calls[0].opts as any).data.variables;
		expect(vars.query).toBe("active=true^ORDERBYnumber");
	});

	it.each([
		{
			name: "replaces an ORDERBY in query with orderBy",
			query: "active=true^ORDERBYnumber",
			options: { orderBy: "priority" },
			sent: "active=true^ORDERBYpriority",
		},
		{
			name: "replaces an ORDERBYDESC in query with orderBy",
			query: "active=true^ORDERBYDESCnumber",
			options: { orderBy: "priority" },
			sent: "active=true^ORDERBYpriority",
		},
		{
			name: "keeps an ORDERBY in query without orderBy",
			query: "active=true^ORDERBYnumber",
			options: {},
			sent: "active=true^ORDERBYnumber",
		},
		{
			name: "replaces a GROUPBY in query with groupBy",
			query: "active=true^GROUPBYstate",
			options: { groupBy: "impact" },
			sent: "active=true^GROUPBYimpact",
		},
		{
			name: "drops a GROUPBY in query without groupBy",
			query: "active=true^GROUPBYstate",
			options: {},
			sent: "active=true",
		},
	])("$name", async ({ query, options, sent }) => {
		const { client, calls } = fakeClient(LIST_GQL);
		await fetchRecordList({
			table: "incident",
			query,
			...options,
			instance: { httpClient: client },
		});
		const vars = (calls[0].opts as any).data.variables;
		expect(vars.query).toBe(sent);
	});

	it("composes filters into the query before GROUPBY/ORDERBY", async () => {
		const { client, calls } = fakeClient(LIST_GQL);
		await fetchRecordList({
			table: "incident",
			query: "active=true",
			orderBy: "number",
			filters: {
				short_description: { operator: "contains", value: "email" },
			},
			instance: { httpClient: client },
		});
		const vars = (calls[0].opts as any).data.variables;
		expect(vars.query).toBe(
			"active=true^short_descriptionLIKEemail^ORDERBYnumber",
		);
	});

	it("ignores blank-value filters when composing the query", async () => {
		const { client, calls } = fakeClient(LIST_GQL);
		await fetchRecordList({
			table: "incident",
			query: "active=true",
			filters: { short_description: { operator: "contains", value: "" } },
			instance: { httpClient: client },
		});
		const vars = (calls[0].opts as any).data.variables;
		expect(vars.query).toBe("active=true");
	});

	it("maps grouped queryRows into groups and flat records", async () => {
		const { client } = fakeClient({
			data: {
				GlideListLayout_Query: {
					getListLayout: {
						tableLabel: "Incidents",
						allColumns: [],
						metadata: { isGrouped: true, groupedColumn: "state" },
						layoutQuery: {
							count: 2,
							groupCount: 1,
							orderByColumn: "number",
							orderByIsDescending: false,
							queryRows: [
								{
									value: "1",
									displayValue: "Open",
									field: "state",
									count: 2,
									aggregateQuery: "state=1",
									query: [
										{
											uniqueId: "row1",
											className: "incident",
											displayValue: "INC0001",
											rowData: [],
										},
										{
											uniqueId: "row2",
											className: "incident",
											displayValue: "INC0002",
											rowData: [],
										},
									],
								},
							],
						},
					},
				},
			},
		});
		const result = await fetchRecordList({
			table: "incident",
			groupBy: "state",
			instance: { httpClient: client },
		});
		expect(result.groups).toHaveLength(1);
		expect(result.groups?.[0].value).toBe("1");
		expect(result.groups?.[0].label).toBe("Open");
		expect(result.groups?.[0].count).toBe(2);
		expect(result.records).toHaveLength(2);
		expect(result.records[0].sysId).toBe("row1");
	});

	it("preserves ungrouped leaf rows alongside group rows", async () => {
		const { client } = fakeClient({
			data: {
				GlideListLayout_Query: {
					getListLayout: {
						tableLabel: "Incidents",
						allColumns: [],
						metadata: { isGrouped: true, groupedColumn: "state" },
						layoutQuery: {
							count: 2,
							groupCount: 1,
							orderByColumn: "number",
							orderByIsDescending: false,
							queryRows: [
								{
									value: "1",
									displayValue: "Open",
									field: "state",
									count: 1,
									aggregateQuery: "state=1",
									query: [
										{
											uniqueId: "row1",
											className: "incident",
											displayValue: "INC0001",
											rowData: [],
										},
									],
								},
								// leaf row without a group bucket
								{
									uniqueId: "row2",
									className: "incident",
									displayValue: "INC0002",
									rowData: [],
								},
							],
						},
					},
				},
			},
		});
		const result = await fetchRecordList({
			table: "incident",
			groupBy: "state",
			instance: { httpClient: client },
		});
		expect(result.groups).toHaveLength(1);
		expect(result.records).toHaveLength(2);
		expect(result.records[1].sysId).toBe("row2");
	});

	it("throws on GraphQL errors", async () => {
		const { client } = fakeClient({ errors: [{ message: "bad" }] });
		await expect(
			fetchRecordList({ table: "t", instance: { httpClient: client } }),
		).rejects.toThrow("GraphQL error");
	});

	it("throws when getListLayout is missing", async () => {
		const { client } = fakeClient({
			data: { GlideListLayout_Query: {} },
		});
		await expect(
			fetchRecordList({ table: "t", instance: { httpClient: client } }),
		).rejects.toThrow("missing getListLayout");
	});

	function guestListClient(tableApiFailure?: unknown) {
		const calls: string[] = [];
		const client: SnHttpClient = {
			request: async (url) => {
				calls.push(url);
				if (url.endsWith("/api/now/graphql"))
					return { data: { data: { GlideListLayout_Query: null } } };
				if (tableApiFailure) throw tableApiFailure;
				return { data: { result: [{ sys_id: "u1" }] } };
			},
		};
		return { client, calls };
	}

	it("reports rejected credentials when GraphQL answers as guest and the Table API returns 401", async () => {
		const { client, calls } = guestListClient(
			Object.assign(new Error("Request failed with status code 401"), {
				response: {
					status: 401,
					data: { error: { message: "User is not authenticated" } },
				},
			}),
		);
		await expect(
			fetchRecordList({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow("[ui] Not authenticated");
		expect(calls).toEqual(["/api/now/graphql", "/api/now/table/sys_user"]);
	});

	it("reads a 401 from a fetch-style client that sets status on the error", async () => {
		const { client } = guestListClient(
			Object.assign(new Error("HTTP 401"), { status: 401 }),
		);
		await expect(
			fetchRecordList({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow("[ui] Not authenticated");
	});

	it("reports no access when GraphQL returns a null list query for an authenticated user", async () => {
		const { client } = guestListClient();
		await expect(
			fetchRecordList({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow("[ui] No access");
	});
});

/* ─── fetchAvailableColumns ─── */

describe("fetchAttachment", () => {
	it("downloads the attachment file as a blob", async () => {
		const blob = new Blob(["img"]);
		const { client, calls } = fakeClient(blob);
		const result = await fetchAttachment("abc 123", {
			instance: { httpClient: client },
		});
		expect(result).toBe(blob);
		expect(calls[0].url).toBe("/api/now/attachment/abc%20123/file");
		expect(calls[0].method).toBe("GET");
		expect(calls[0].opts).toMatchObject({ responseType: "blob" });
	});

	it("rejects when the client ignores responseType", async () => {
		const { client } = fakeClient({ result: {} });
		await expect(
			fetchAttachment("abc", { instance: { httpClient: client } }),
		).rejects.toThrow(/responseType "blob"/);
	});
});

describe("fetchAvailableColumns", () => {
	const FIELD_LIST_GQL = {
		data: {
			GlideLayout_Query: {
				fieldNameListDataRetriever: {
					fieldGlideList: [
						{
							fieldNameData: [
								{ value: "number", displayValue: "Number" },
								{
									value: "caller_id",
									displayValue: "Caller",
									isFieldReferenceType: true,
									referenceDataKey: "sys_user",
								},
							],
						},
					],
				},
			},
		},
	};

	it("POSTs the snListSelector operation, with table as referenceFieldTableName and tableName blank", async () => {
		const { client, calls } = fakeClient(FIELD_LIST_GQL);
		await fetchAvailableColumns({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/graphql");
		expect(calls[0].method).toBe("POST");
		const data = (calls[0].opts as any).data;
		expect(data.operationName).toBe(SN_FIELD_NAME_LIST_OPERATION_NAME);
		expect(data.variables).toEqual({
			tableName: "",
			referenceFieldTableName: "incident",
			allowExtendedFields: true,
		});
	});

	it("sends allowExtendedFields: false when explicitly opted out", async () => {
		const { client, calls } = fakeClient(FIELD_LIST_GQL);
		await fetchAvailableColumns({
			table: "incident",
			allowExtendedFields: false,
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).data.variables.allowExtendedFields).toBe(
			false,
		);
	});

	it("maps each field, flattening across fieldGlideList entries", async () => {
		const { client } = fakeClient(FIELD_LIST_GQL);
		const columns = await fetchAvailableColumns({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(columns).toEqual([
			{ field: "number", label: "Number", isReference: false },
			{
				field: "caller_id",
				label: "Caller",
				isReference: true,
				referenceTable: "sys_user",
			},
		]);
	});

	it("falls back to the field name when displayValue is empty", async () => {
		const { client } = fakeClient({
			data: {
				GlideLayout_Query: {
					fieldNameListDataRetriever: {
						fieldGlideList: [
							{ fieldNameData: [{ value: "number", displayValue: "" }] },
						],
					},
				},
			},
		});
		const columns = await fetchAvailableColumns({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(columns[0]).toEqual({
			field: "number",
			label: "number",
			isReference: false,
		});
	});

	it("returns an empty array when fieldGlideList is missing", async () => {
		const { client } = fakeClient({
			data: { GlideLayout_Query: { fieldNameListDataRetriever: {} } },
		});
		expect(
			await fetchAvailableColumns({
				table: "incident",
				instance: { httpClient: client },
			}),
		).toEqual([]);
	});

	it("throws on GraphQL errors", async () => {
		const { client } = fakeClient({ errors: [{ message: "bad" }] });
		await expect(
			fetchAvailableColumns({
				table: "incident",
				instance: { httpClient: client },
			}),
		).rejects.toThrow("GraphQL error");
	});
});

/* ─── saveListColumns ─── */

describe("saveListColumns", () => {
	it("PATCHes the personalize_columns endpoint for the table", async () => {
		const { client, calls } = fakeClient({});
		await saveListColumns({
			table: "incident",
			fields: ["number", "short_description"],
			instance: { httpClient: client },
		});
		expect(calls[0].url).toBe("/api/now/ui/personalize_columns/incident");
		expect(calls[0].method).toBe("PATCH");
	});

	it("comma-joins fields (in order) as sysparm_fields, and defaults sysparm_view to empty", async () => {
		const { client, calls } = fakeClient({});
		await saveListColumns({
			table: "incident",
			fields: ["number", "short_description"],
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).params).toEqual({
			sysparm_fields: "number,short_description",
			sysparm_view: "",
			sysparm_relationship_id: "",
		});
	});

	it("sends the view when provided", async () => {
		const { client, calls } = fakeClient({});
		await saveListColumns({
			table: "incident",
			fields: ["number"],
			view: "itam_workspace",
			instance: { httpClient: client },
		});
		expect((calls[0].opts as any).params.sysparm_view).toBe("itam_workspace");
	});

	it("URL-encodes the table name", async () => {
		const { client, calls } = fakeClient({});
		await saveListColumns({
			table: "my table",
			fields: [],
			instance: { httpClient: client },
		});
		expect(calls[0].url).toContain("my%20table");
	});
});

/* ─── default transport (no instance.httpClient) ─── */

describe("default transport", () => {
	it("creates the sn-http-request client once and reuses it across requests", async () => {
		snHttpFactory.mockClear();
		await fetchFormData({ table: "incident" }).catch(() => {});
		await fetchFormData({ table: "incident" }).catch(() => {});
		expect(snHttpFactory).toHaveBeenCalledTimes(1);
	});
});

describe("httpClient contract", () => {
	/**
	 * A fetch-based client that resolves the parsed body itself used to lose the
	 * GraphQL `data` (a GraphQL body is `{ data, errors }`, so `response.data`
	 * read one level too deep). Such a client now gets told what to return.
	 */
	it("rejects a client that resolves the bare body", async () => {
		const client: SnHttpClient = {
			request: async () => FORM_GQL as unknown as SnHttpResponse,
		};
		await expect(
			fetchFormData({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow(/must resolve \{ data: <parsed body> \}/);
	});

	it("rejects a client that resolves nothing", async () => {
		const client: SnHttpClient = {
			request: async () => undefined as unknown as SnHttpResponse,
		};
		await expect(
			fetchRecordList({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow(/must resolve/);
	});

	it("keeps GraphQL errors from a { data } response", async () => {
		const client: SnHttpClient = {
			request: async () => ({
				data: { data: null, errors: [{ message: "boom" }] },
				status: 200,
			}),
		};
		await expect(
			fetchFormData({ table: "incident", instance: { httpClient: client } }),
		).rejects.toThrow(/boom/);
	});
});
