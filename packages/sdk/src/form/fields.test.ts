import type { JSONSchema7 } from "json-schema";
import { describe, expect, it, vi } from "vitest";
import {
	applyFormDefaults,
	fieldLabel,
	fieldSpecOf,
	mergeFieldUi,
	pickWidget,
	resolveFields,
} from "./fields";

const schema: JSONSchema7 = {
	type: "object",
	required: ["name"],
	properties: {
		name: { type: "string", title: "Name" },
		email: { type: "string", format: "email" },
		age: { type: "integer" },
	},
};

describe("mergeFieldUi", () => {
	it("returns the base unchanged without overrides", () => {
		const base = { "ui:title": "A" };
		expect(mergeFieldUi(base, undefined)).toBe(base);
	});

	it("ranks typed overrides above uiOptions above the base", () => {
		expect(
			mergeFieldUi(
				{ "ui:title": "base", "ui:placeholder": "base" },
				{ label: "typed", uiOptions: { "ui:title": "opts", "ui:help": "h" } },
			),
		).toEqual({
			"ui:title": "typed",
			"ui:placeholder": "base",
			"ui:help": "h",
		});
	});

	it("merges ui:options key by key and folds rows in", () => {
		expect(
			mergeFieldUi(
				{ "ui:options": { a: 1, b: 1 } },
				{ uiOptions: { "ui:options": { b: 2 } }, rows: 4 },
			),
		).toEqual({ "ui:options": { a: 1, b: 2, rows: 4 } });
	});

	it("maps every typed override onto its ui key", () => {
		expect(
			mergeFieldUi(undefined, {
				widget: "textarea",
				description: "d",
				placeholder: "p",
				readOnly: true,
				disabled: false,
			}),
		).toEqual({
			"ui:widget": "textarea",
			"ui:description": "d",
			"ui:placeholder": "p",
			"ui:readonly": true,
			"ui:disabled": false,
		});
	});
});

describe("applyFormDefaults", () => {
	it("is a no-op in an editable form", () => {
		const ui = { "ui:title": "A" };
		expect(applyFormDefaults(ui, false, "edit")).toBe(ui);
	});

	it("defaults read-only and display mode without overriding the field", () => {
		expect(applyFormDefaults(undefined, true, "display")).toEqual({
			"ui:readonly": true,
			"ui:displaymode": "display",
		});
		expect(applyFormDefaults({ "ui:readonly": false }, true, "edit")).toEqual({
			"ui:readonly": false,
		});
	});
});

describe("fieldSpecOf / resolveFields", () => {
	it("builds a spec with required and ui from the schema", () => {
		expect(
			fieldSpecOf(schema, { fields: { name: { "ui:title": "N" } } }, "name"),
		).toEqual({
			name: "name",
			schema: { type: "string", title: "Name" },
			required: true,
			ui: { "ui:title": "N" },
		});
		expect(fieldSpecOf(schema, undefined, "missing")).toBeNull();
		expect(fieldSpecOf(schema, undefined, "toString")).toBeNull();
	});

	it("keeps the requested order and skips unknown names with a warning", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const fields = resolveFields(schema, undefined, ["age", "nope", "name"]);
		expect(fields.map((f) => f.name)).toEqual(["age", "name"]);
		expect(warn).toHaveBeenCalledTimes(1);
		warn.mockRestore();
	});
});

describe("fieldLabel", () => {
	it("prefers ui:title, then the schema title, then the name", () => {
		const fields = resolveFields(
			schema,
			{ fields: { email: { "ui:title": "E-mail" } } },
			["name", "email", "age"],
		);
		expect(fieldLabel(fields, "email")).toBe("E-mail");
		expect(fieldLabel(fields, "name")).toBe("Name");
		expect(fieldLabel(fields, "age")).toBe("age");
		expect(fieldLabel(fields, "gone")).toBe("gone");
	});
});

describe("pickWidget", () => {
	const map = { email: "E", integer: "I", custom: "C" };

	it("looks up ui:widget alone when one is requested", () => {
		expect(
			pickWidget(map, { type: "integer" }, { "ui:widget": "custom" }),
		).toBe("C");
		expect(
			pickWidget(map, { type: "integer" }, { "ui:widget": "other" }),
		).toBeUndefined();
	});

	it("falls back from format to type", () => {
		expect(
			pickWidget(map, { type: "string", format: "email" }, undefined),
		).toBe("E");
		expect(pickWidget(map, { type: "integer" }, undefined)).toBe("I");
	});

	it("ignores inherited keys and a missing map", () => {
		expect(
			pickWidget(map, { type: "string" }, { "ui:widget": "toString" }),
		).toBeUndefined();
		expect(
			pickWidget(undefined, { type: "integer" }, undefined),
		).toBeUndefined();
	});
});
