import type { JSONSchema7 } from "json-schema";
import { describe, expect, it } from "vitest";
import { widgetKindOf } from "./widget-kind";

const ref = { type: "string", "x-snc-reference": {} } as JSONSchema7;

describe("widgetKindOf", () => {
	it("maps plain types", () => {
		expect(widgetKindOf({ type: "string" })).toBe("string");
		expect(widgetKindOf({ type: "boolean" })).toBe("boolean");
		expect(widgetKindOf({ type: "number" })).toBe("number");
		expect(widgetKindOf({ type: "integer" })).toBe("number");
		expect(widgetKindOf({ type: "object" })).toBe("fallback");
		expect(widgetKindOf(undefined as never)).toBe("fallback");
	});

	it("maps string formats", () => {
		expect(widgetKindOf({ type: "string", format: "date" })).toBe("date");
		expect(widgetKindOf({ type: "string", format: "date-time" })).toBe(
			"datetime",
		);
		expect(widgetKindOf({ type: "string", format: "time" })).toBe("time");
		expect(widgetKindOf({ type: "string", format: "email" })).toBe("email");
		expect(widgetKindOf({ type: "string", format: "uri" })).toBe("url");
		expect(widgetKindOf({ type: "string", format: "url" })).toBe("url");
	});

	it("ignores formats on non-string types", () => {
		expect(widgetKindOf({ type: "integer", format: "date" } as never)).toBe(
			"number",
		);
	});

	it("renders fields with options as a select, including numeric ones", () => {
		expect(widgetKindOf({ type: "string", enum: ["a", "b"] })).toBe("select");
		expect(widgetKindOf({ oneOf: [{ const: "a", title: "A" }] })).toBe(
			"select",
		);
		expect(widgetKindOf({ type: "integer", enum: [1, 2] })).toBe("select");
	});

	it("keeps boolean fields on the boolean widget even with an enum", () => {
		expect(widgetKindOf({ type: "boolean", enum: [true, false] })).toBe(
			"boolean",
		);
	});

	it("honours an explicit ui:widget", () => {
		expect(widgetKindOf({ type: "string" }, { "ui:widget": "password" })).toBe(
			"password",
		);
		expect(widgetKindOf({ type: "string" }, { "ui:widget": "textarea" })).toBe(
			"textarea",
		);
		expect(
			widgetKindOf(
				{ type: "string", enum: ["a", "b"] },
				{ "ui:widget": "radio" },
			),
		).toBe("radio");
	});

	it("ignores a ui:widget the field can't support", () => {
		expect(widgetKindOf({ type: "integer" }, { "ui:widget": "password" })).toBe(
			"number",
		);
		expect(widgetKindOf({ type: "string" }, { "ui:widget": "radio" })).toBe(
			"string",
		);
		expect(widgetKindOf({ type: "string" }, { "ui:widget": "custom" })).toBe(
			"string",
		);
	});

	it("renders long strings as a textarea unless ui:widget says otherwise", () => {
		expect(widgetKindOf({ type: "string", maxLength: 1000 })).toBe("textarea");
		expect(widgetKindOf({ type: "string", maxLength: 100 })).toBe("string");
		expect(
			widgetKindOf(
				{ type: "string", maxLength: 1000 },
				{ "ui:widget": "password" },
			),
		).toBe("password");
	});

	it("ui:widget beats format", () => {
		expect(
			widgetKindOf(
				{ type: "string", format: "date" },
				{ "ui:widget": "textarea" },
			),
		).toBe("textarea");
	});

	it("format beats options", () => {
		expect(widgetKindOf({ type: "string", format: "date", enum: ["x"] })).toBe(
			"date",
		);
	});

	it("x-snc-reference beats everything", () => {
		expect(widgetKindOf(ref)).toBe("reference");
		expect(widgetKindOf({ ...ref, format: "email" })).toBe("reference");
		expect(widgetKindOf(ref, { "ui:widget": "textarea" })).toBe("reference");
	});
});
