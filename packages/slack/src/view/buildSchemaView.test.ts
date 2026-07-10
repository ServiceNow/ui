import { beforeEach, describe, expect, it } from "vitest";
import { clearSlackForms, registerSlackForm } from "../form-registry";
import { clearWidgets } from "../registry";
import { registerDefaultWidgets } from "../widgets/index";
import { buildSchemaView } from "./buildSchemaView";

beforeEach(() => {
	clearSlackForms();
	clearWidgets();
	registerDefaultWidgets();
});

describe("buildSchemaView", () => {
	it("throws for an unregistered formId", () => {
		expect(() => buildSchemaView({ formId: "missing", values: {} })).toThrow(
			/No form registered/,
		);
	});

	it("builds an input block per editable field, in schema order", () => {
		registerSlackForm("f1", {
			title: "Edit",
			schema: {
				type: "object",
				required: ["name"],
				properties: {
					name: { type: "string", title: "Name" },
					active: { type: "boolean", title: "Active" },
					age: { type: "number", title: "Age" },
					role: {
						type: "string",
						title: "Role",
						oneOf: [
							{ const: "dev", title: "Developer" },
							{ const: "pm", title: "Product Manager" },
						],
					},
					notes: { type: "string", title: "Notes", maxLength: 500 },
				},
			},
		});

		const view = buildSchemaView({
			formId: "f1",
			values: { name: "Ada", active: true, age: 30, role: "dev" },
		});

		expect(view.type).toBe("modal");
		expect(view.title).toEqual({ type: "plain_text", text: "Edit" });
		expect(view.blocks).toHaveLength(5);

		const [nameBlock, activeBlock, ageBlock, roleBlock, notesBlock] =
			view.blocks as any[];

		expect(nameBlock).toMatchObject({
			type: "input",
			block_id: "f_name",
			optional: false,
			element: {
				type: "plain_text_input",
				action_id: "f_name",
				initial_value: "Ada",
			},
		});

		expect(activeBlock).toMatchObject({
			type: "input",
			block_id: "f_active",
			element: { type: "checkboxes", action_id: "f_active" },
		});
		expect(activeBlock.element.initial_options).toHaveLength(1);

		expect(ageBlock).toMatchObject({
			type: "input",
			block_id: "f_age",
			element: {
				type: "number_input",
				action_id: "f_age",
				is_decimal_allowed: true,
				initial_value: "30",
			},
		});

		expect(roleBlock).toMatchObject({
			type: "input",
			block_id: "f_role",
			element: {
				type: "static_select",
				action_id: "f_role",
				initial_option: { value: "dev" },
			},
		});
		expect(roleBlock.element.options).toEqual([
			{ text: { type: "plain_text", text: "Developer" }, value: "dev" },
			{
				text: { type: "plain_text", text: "Product Manager" },
				value: "pm",
			},
		]);

		// A long-string field falls back to the textarea widget (multiline input).
		expect(notesBlock).toMatchObject({
			type: "input",
			block_id: "f_notes",
			element: { type: "plain_text_input", multiline: true },
		});
	});

	it("drops a zero-length placeholder option from a select field", () => {
		// static_select rejects an empty option value, but ServiceNow choice
		// lists commonly include a "-- None --" entry with an empty const.
		registerSlackForm("f1b", {
			title: "Edit",
			schema: {
				type: "object",
				properties: {
					category: {
						type: "string",
						title: "Category",
						oneOf: [
							{ const: "", title: "-- None --" },
							{ const: "hardware", title: "Hardware" },
						],
					},
				},
			},
		});

		const view = buildSchemaView({ formId: "f1b", values: {} });
		const block = view.blocks[0] as any;
		expect(block.element.options).toEqual([
			{ text: { type: "plain_text", text: "Hardware" }, value: "hardware" },
		]);
		expect(block.element.initial_option).toBeUndefined();
	});

	it("renders read-only fields as non-interactive section blocks", () => {
		registerSlackForm("f2", {
			title: "View",
			schema: {
				type: "object",
				properties: {
					name: {
						type: "string",
						title: "Name",
						readOnly: true,
					},
				},
			},
		});

		const view = buildSchemaView({ formId: "f2", values: { name: "Ada" } });
		expect(view.blocks[0]).toMatchObject({
			type: "section",
			block_id: "f_name",
			text: { type: "mrkdwn", text: "*Name*\nAda" },
		});
	});

	it("prefers displayValues over the raw value for read-only fields", () => {
		registerSlackForm("f2b", {
			title: "View",
			schema: {
				type: "object",
				properties: {
					caller_id: {
						type: "string",
						title: "Caller",
						readOnly: true,
					},
				},
			},
		});

		const view = buildSchemaView({
			formId: "f2b",
			values: { caller_id: "a1b2c3" },
			displayValues: { caller_id: "Ada Lovelace" },
		});
		expect(view.blocks[0]).toMatchObject({
			type: "section",
			block_id: "f_caller_id",
			text: { type: "mrkdwn", text: "*Caller*\nAda Lovelace" },
		});
	});

	it("falls back to the raw value when no displayValue is given", () => {
		registerSlackForm("f2c", {
			title: "View",
			schema: {
				type: "object",
				properties: {
					caller_id: {
						type: "string",
						title: "Caller",
						readOnly: true,
					},
				},
			},
		});

		const view = buildSchemaView({
			formId: "f2c",
			values: { caller_id: "a1b2c3" },
		});
		expect(view.blocks[0]).toMatchObject({
			type: "section",
			block_id: "f_caller_id",
			text: { type: "mrkdwn", text: "*Caller*\na1b2c3" },
		});
	});

	it("uses the registered title by default", () => {
		registerSlackForm("f2d", {
			title: "Edit",
			schema: { type: "object", properties: {} },
		});
		const view = buildSchemaView({ formId: "f2d", values: {} });
		expect(view.title).toEqual({ type: "plain_text", text: "Edit" });
	});

	it("overrides the title for a single render", () => {
		registerSlackForm("f2e", {
			title: "Edit",
			schema: { type: "object", properties: {} },
		});
		const view = buildSchemaView({
			formId: "f2e",
			values: {},
			title: "Edit INC0010025",
		});
		expect(view.title).toEqual({ type: "plain_text", text: "Edit INC0010025" });
	});

	it("truncates an overridden title to Slack's 24-character limit", () => {
		registerSlackForm("f2f", {
			title: "Edit",
			schema: { type: "object", properties: {} },
		});
		const view = buildSchemaView({
			formId: "f2f",
			values: {},
			title: "Edit Incident INC0010025 extra",
		});
		expect(view.title).toEqual({
			type: "plain_text",
			text: "Edit Incident INC001002…",
		});
		expect((view.title as { text: string }).text.length).toBe(24);
	});

	it("renders an unmatched schema type via the fallback widget", () => {
		registerSlackForm("f3", {
			title: "View",
			schema: {
				type: "object",
				properties: {
					tags: { type: "array", title: "Tags" },
				},
			},
		});

		const view = buildSchemaView({
			formId: "f3",
			values: { tags: ["a", "b"] },
		});
		expect(view.blocks[0]).toMatchObject({
			type: "section",
			block_id: "f_tags",
			text: { type: "mrkdwn", text: "*Tags*\na, b" },
		});
	});

	it("encodes formId and values into private_metadata", () => {
		registerSlackForm("f4", {
			title: "Edit",
			schema: {
				type: "object",
				properties: { name: { type: "string", title: "Name" } },
			},
		});
		const view = buildSchemaView({ formId: "f4", values: { name: "Ada" } });
		expect(JSON.parse(view.private_metadata as string)).toEqual({
			formId: "f4",
			values: { name: "Ada" },
			meta: undefined,
		});
	});
});
