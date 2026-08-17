import { afterEach, describe, expect, it } from "vitest";
import type { SnHttpClient } from "./api";
import { setHttpClient } from "./api";
import {
	type LoadGlideFormResult,
	loadGlideForm,
	toFormMessages,
} from "./load";
import type { FormMessage } from "./types";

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
				formMessages: [{ level: "info", message: "Test message", actions: [] }],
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
			{ message: "bad", level: "error" },
			{ message: "careful", level: "warning" },
			{ message: "fyi", level: "info" },
		]);
	});

	it("treats an unknown or missing level as info rather than dropping it", () => {
		const messages = toFormMessages(
			loadedForm([
				{ message: "no level", level: "" },
				{ message: "odd level", level: "trivial" },
			]),
		);
		expect(messages.map((m) => m.level)).toEqual(["info", "info"]);
	});

	it("matches a level case-insensitively", () => {
		expect(
			toFormMessages(loadedForm([{ message: "x", level: "ERROR" }]))[0],
		).toEqual({ message: "x", level: "error" });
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
				level: "info",
			},
		]);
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
			"spaced out",
		]);
	});

	it("leaves an unrecognized entity alone instead of mangling it", () => {
		expect(
			toFormMessages(loadedForm([{ message: "a &weird; b", level: "info" }]))[0]
				.message,
		).toBe("a &weird; b");
	});

	/**
	 * `String.fromCodePoint` throws a RangeError past Unicode's last codepoint.
	 * This runs while a form loads, so an out-of-range entity must degrade to the
	 * text as written rather than take the render down with it.
	 */
	it("leaves an out-of-range numeric entity alone instead of throwing", () => {
		const messages = toFormMessages(
			loadedForm([
				{ message: "a &#99999999; b", level: "info" },
				{ message: "a &#x110000; b", level: "info" },
				// The boundary either side: the last valid codepoint still decodes.
				{ message: "a &#x10FFFF; b", level: "info" },
			]),
		);
		expect(messages.map((m) => m.message)).toEqual([
			"a &#99999999; b",
			"a &#x110000; b",
			`a ${String.fromCodePoint(0x10ffff)} b`,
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
		).toEqual([{ message: "kept", level: "info" }]);
	});

	it("folds in lastErrorMessage as an error, ahead of the form messages", () => {
		expect(
			toFormMessages(loadedForm([{ message: "fyi", level: "info" }], "Boom")),
		).toEqual([
			{ message: "Boom", level: "error" },
			{ message: "fyi", level: "info" },
		]);
	});

	it("ignores an empty lastErrorMessage", () => {
		expect(toFormMessages(loadedForm([], ""))).toEqual([]);
	});

	it("keeps the server's actions on the loaded form for a consumer to use", () => {
		// The actions half of the same captured payload.
		const form = loadedForm([
			{
				message: "This record is in the app application.",
				level: "info",
				actions: [
					{
						label: "Switch scope",
						actionName: "set_transaction_scope",
						meta: [
							{ name: "scopeId", value: "c714bfa067ac45519b1f8e55a9f461d4" },
						],
					},
				],
			},
		]);
		// Not mapped into the normalised message — acting on one means driving a
		// platform transaction (see toFormMessages' doc comment).
		expect(toFormMessages(form)[0]).toEqual({
			message: "This record is in the app application.",
			level: "info",
		});
		expect(form.formMessages[0].actions?.[0]).toEqual({
			label: "Switch scope",
			actionName: "set_transaction_scope",
			meta: [{ name: "scopeId", value: "c714bfa067ac45519b1f8e55a9f461d4" }],
		});
	});
});
