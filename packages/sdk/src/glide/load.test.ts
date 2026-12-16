import { describe, expect, it } from "vitest";
import type { SnHttpClient } from "./api";
import { dataToWriteValues } from "./coerce";
import {
	type LoadGlideFormResult,
	loadGlideForm,
	toFormMessages,
} from "./load";
import type { FormMessage } from "./types";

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
				formMessages: [{ level: "info", message: "Test message" }],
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
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
		expect(result.schema.type).toBe("object");
		expect(result.schema.properties?.short_description).toMatchObject({
			type: "string",
			title: "Short description",
		});
	});

	it("returns a UISchema with layout sections", async () => {
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.ui).toBeDefined();
		expect(result.ui.layout?.sections).toEqual([]);
	});

	it("coerces record values into typed data", async () => {
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
		expect(result.data.short_description).toBe("Something broke");
		expect(result.data.active).toBe(true);
	});

	it("leaves a hidden field out of the schema, data and display values", async () => {
		const layout = FORM_GQL.data.GlideLayout_Query.formLayout;
		const client = makeClient({
			...FORM_GQL,
			data: {
				...FORM_GQL.data,
				GlideLayout_Query: {
					formLayout: {
						...layout,
						fieldStates: [
							{
								name: "active",
								mandatory: false,
								readonly: false,
								hidden: true,
							},
						],
					},
				},
			},
		});
		const result = await loadGlideForm({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
		expect(result.schema.properties).not.toHaveProperty("active");
		expect(result.data).not.toHaveProperty("active");
		expect(result.displayValues).not.toHaveProperty("active");
		expect(result.data.short_description).toBe("Something broke");
	});

	it("leaves a hidden field out of what a save sends, while converting a visible date-time", async () => {
		const layout = FORM_GQL.data.GlideLayout_Query.formLayout;
		const dateTime = (name: string, label: string) => ({
			name,
			dictionary: {
				...layout.elementsData[0].dictionary,
				type: "glide_date_time",
				internalType: "glide_date_time",
				name,
				label,
			},
		});
		const value = (name: string) => ({
			name,
			value: "2026-12-25 09:00:00",
			displayValue: "2026-12-25 09:00:00",
			valuesList: [],
		});
		const client = makeClient({
			...FORM_GQL,
			data: {
				...FORM_GQL.data,
				GlideLayout_Query: {
					formLayout: {
						...layout,
						elementsData: [
							...layout.elementsData,
							dateTime("due_date", "Due date"),
							dateTime("follow_up", "Follow up"),
						],
						recordValues: [
							...layout.recordValues,
							value("due_date"),
							value("follow_up"),
						],
						fieldStates: [
							{
								name: "follow_up",
								mandatory: false,
								readonly: false,
								hidden: true,
							},
						],
					},
				},
			},
		});
		const result = await loadGlideForm({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
		// What NowForm sends on save.
		const payload = dataToWriteValues(result.data, result.schema);
		expect(payload).not.toHaveProperty("follow_up");
		expect(payload.due_date).toBe("2026-12-25 09:00:00");
		expect(payload.short_description).toBe("Something broke");
	});

	it("keeps a hidden prefilled value on a create form, in write form", async () => {
		const layout = FORM_GQL.data.GlideLayout_Query.formLayout;
		const hiddenState = (name: string) => ({
			name,
			mandatory: false,
			readonly: false,
			hidden: true,
		});
		const client = makeClient({
			...FORM_GQL,
			data: {
				...FORM_GQL.data,
				GlideLayout_Query: {
					formLayout: {
						...layout,
						sysId: "-1",
						elementsData: [
							...layout.elementsData,
							{
								name: "parent",
								dictionary: {
									...layout.elementsData[0].dictionary,
									type: "reference",
									internalType: "reference",
									name: "parent",
									label: "Parent",
								},
								reference: "task",
							},
							{
								name: "follow_up",
								dictionary: {
									...layout.elementsData[0].dictionary,
									type: "glide_date_time",
									internalType: "glide_date_time",
									name: "follow_up",
									label: "Follow up",
								},
							},
						],
						recordValues: [
							...layout.recordValues,
							{
								name: "parent",
								value: "p1",
								displayValue: "PRB0000001",
								valuesList: [],
							},
							{
								name: "follow_up",
								value: "2026-12-25 09:00:00",
								displayValue: "2026-12-25 09:00:00",
								valuesList: [],
							},
						],
						fieldStates: [hiddenState("parent"), hiddenState("follow_up")],
					},
				},
			},
		});
		const result = await loadGlideForm({
			table: "incident",
			query: "parent=p1",
			instance: { httpClient: client },
		});
		expect(result.schema.properties).not.toHaveProperty("parent");
		expect(result.displayValues).not.toHaveProperty("parent");
		const payload = dataToWriteValues(result.data, result.schema);
		expect(payload.parent).toBe("p1");
		expect(payload.follow_up).toBe("2026-12-25 09:00:00");
	});

	it("indexes non-empty display values", async () => {
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
		expect(result.displayValues.short_description).toBe("Something broke");
	});

	it("populates meta from the layout fields", async () => {
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			sysId: "abc123",
			instance: { httpClient: client },
		});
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
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.formMessages).toHaveLength(1);
		expect(result.formMessages[0].message).toBe("Test message");
	});

	it("returns fieldMessages from the layout", async () => {
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.fieldMessages).toEqual([]);
	});

	it("returns dataLookupFields from the sibling query", async () => {
		const client = makeClient(FORM_GQL);
		const result = await loadGlideForm({
			table: "incident",
			instance: { httpClient: client },
		});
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
		const client = makeClient(bodyWithoutEncoded);
		const result = await loadGlideForm({
			table: "incident",
			instance: { httpClient: client },
		});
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
		const client = makeClient(body);
		const result = await loadGlideForm({
			table: "incident",
			instance: { httpClient: client },
		});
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
		const client = makeClient(bodyNoMeta);
		const result = await loadGlideForm({
			table: "incident",
			instance: { httpClient: client },
		});
		expect(result.meta.modCount).toBe(0);
	});
});

/* ─── toFormMessages ─── */

/**
 * A loaded form carrying just the message-bearing bits. Everything else is
 * irrelevant to the normaliser, so it stays empty rather than duplicating the
 * layout fixture above.
 */
function loadedForm(
	formMessages: FormMessage[],
	lastErrorMessage = "",
): LoadGlideFormResult {
	return {
		schema: {},
		ui: {},
		data: {},
		displayValues: {},
		meta: {
			sysId: "abc123",
			modCount: 0,
			baseTable: "incident",
			canRead: true,
			isValid: true,
			lastErrorMessage,
			encodedRecord: "",
		},
		formMessages,
		fieldMessages: [],
		dataLookupFields: [],
		actions: null,
	};
}

describe("toFormMessages", () => {
	it("returns [] when the server sent nothing", () => {
		expect(toFormMessages(loadedForm([]))).toEqual([]);
	});

	it("maps the platform's levels onto ours", () => {
		const messages = toFormMessages(
			loadedForm([
				{ message: "bad", level: "error" },
				{ message: "careful", level: "warning" },
				{ message: "fyi", level: "info" },
			]),
		);
		expect(messages).toEqual([
			{ message: "bad", level: "negative" },
			{ message: "careful", level: "caution" },
			{ message: "fyi", level: "neutral" },
		]);
	});

	it("treats an unknown or missing level as neutral rather than dropping it", () => {
		const messages = toFormMessages(
			loadedForm([
				{ message: "no level", level: "" },
				{ message: "odd level", level: "trivial" },
			]),
		);
		expect(messages.map((m) => m.level)).toEqual(["neutral", "neutral"]);
	});

	it("matches a level case-insensitively", () => {
		expect(
			toFormMessages(loadedForm([{ message: "x", level: "ERROR" }]))[0],
		).toEqual({ message: "x", level: "negative" });
	});

	// Captured from a live instance: reading the example app's business rule
	// (sys_script, scope sn_incident_manage) from a global-scope session. The
	// application name is an anchor to its sys_scope record, so rendered as text
	// the markup would be shown to the user verbatim.
	it("reduces a scope-conflict message's markup to its text", () => {
		const messages = toFormMessages(
			loadedForm([
				{
					message:
						'This record is in the <a href="sys_scope.do?sys_id=c714bfa067ac45519b1f8e55a9f461d4">incident-manager-app</a> application.',
					level: "info",
				},
			]),
		);
		expect(messages).toEqual([
			{
				message: "This record is in the incident-manager-app application.",
				level: "neutral",
			},
		]);
	});

	/** For a surface that renders the message as HTML rather than as text. */
	it("keeps the markup when stripMarkup is off", () => {
		const raw =
			'This record is in the <a href="sys_scope.do?sys_id=c714">app</a>.';
		expect(
			toFormMessages(loadedForm([{ message: raw, level: "info" }]), {
				stripMarkup: false,
			}),
		).toEqual([{ message: raw, level: "neutral" }]);
	});

	it("keeps lastErrorMessage's markup too, and still drops the empties", () => {
		expect(
			toFormMessages(
				loadedForm([{ message: "   ", level: "info" }], "<b>x</b>"),
				{
					stripMarkup: false,
				},
			),
		).toEqual([{ message: "<b>x</b>", level: "negative" }]);
	});

	it("decodes the entities the platform's templates emit", () => {
		const messages = toFormMessages(
			loadedForm([
				{ message: "Sales &amp; Service", level: "info" },
				{ message: "Don&#39;t edit this", level: "info" },
				{ message: "spaced&nbsp;out", level: "info" },
			]),
		);
		expect(messages.map((m) => m.message)).toEqual([
			"Sales & Service",
			"Don't edit this",
			// `&nbsp;` decodes to the real non-breaking space, not a plain one.
			"spaced\u00a0out",
		]);
	});

	it("leaves an unrecognized entity alone instead of mangling it", () => {
		expect(
			toFormMessages(loadedForm([{ message: "a &weird; b", level: "info" }]))[0]
				.message,
		).toBe("a &weird; b");
	});

	/** Out-of-range numeric references become U+FFFD, per the HTML spec. */
	it("replaces an out-of-range numeric entity rather than throwing", () => {
		const messages = toFormMessages(
			loadedForm([
				{ message: "a &#99999999; b", level: "info" },
				{ message: "a &#x110000; b", level: "info" },
			]),
		);
		expect(messages.map((m) => m.message)).toEqual([
			"a \ufffd b",
			"a \ufffd b",
		]);
	});

	it("drops messages with no text of their own", () => {
		expect(
			toFormMessages(
				loadedForm([
					{ message: "", level: "error" },
					{ message: "   ", level: "info" },
					{ message: "<span></span>", level: "info" },
					{ message: "kept", level: "info" },
				]),
			),
		).toEqual([{ message: "kept", level: "neutral" }]);
	});

	it("folds in lastErrorMessage as an error, ahead of the form messages", () => {
		expect(
			toFormMessages(loadedForm([{ message: "fyi", level: "info" }], "Boom")),
		).toEqual([
			{ message: "Boom", level: "negative" },
			{ message: "fyi", level: "neutral" },
		]);
	});

	it("ignores an empty lastErrorMessage", () => {
		expect(toFormMessages(loadedForm([], ""))).toEqual([]);
	});
});
