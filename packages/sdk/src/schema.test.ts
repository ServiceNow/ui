import { describe, expect, it } from "vitest";
import type { WidgetContext } from "./context";
import {
	displayStringOf,
	hasOptions,
	hintOf,
	inputTextOf,
	isDisabled,
	isDisplayMode,
	isEditable,
	isReadOnly,
	labelOf,
	optionsOf,
	placeholderOf,
	withOptions,
} from "./schema";

function ctx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "field",
		schema: { type: "string" },
		value: undefined,
		setValue: () => {},
		...overrides,
	};
}

describe("labelOf", () => {
	it("returns ui:title when present", () => {
		expect(labelOf(ctx({ ui: { "ui:title": "My Label" } }))).toBe("My Label");
	});
	it("falls back to schema.title", () => {
		expect(labelOf(ctx({ schema: { title: "Schema Title" } }))).toBe(
			"Schema Title",
		);
	});
	it("falls back to the field name when neither is set", () => {
		expect(labelOf(ctx({ name: "user_name" }))).toBe("user_name");
	});
});

describe("hintOf", () => {
	it("returns ui:description when present", () => {
		expect(hintOf(ctx({ ui: { "ui:description": "hint text" } }))).toBe(
			"hint text",
		);
	});
	it("falls back to schema.description", () => {
		expect(hintOf(ctx({ schema: { description: "schema desc" } as any }))).toBe(
			"schema desc",
		);
	});
	it("returns undefined when neither is set", () => {
		expect(hintOf(ctx())).toBeUndefined();
	});
});

describe("placeholderOf", () => {
	it("returns ui:placeholder when set", () => {
		expect(
			placeholderOf(ctx({ ui: { "ui:placeholder": "Enter value" } })),
		).toBe("Enter value");
	});
	it("returns undefined when not set", () => {
		expect(placeholderOf(ctx())).toBeUndefined();
	});
});

describe("isReadOnly", () => {
	it("returns true when ui:readonly is set", () => {
		expect(isReadOnly(ctx({ ui: { "ui:readonly": true } }))).toBe(true);
	});
	it("returns true when schema.readOnly is set", () => {
		expect(isReadOnly(ctx({ schema: { readOnly: true } as any }))).toBe(true);
	});
	it("returns false when neither is set", () => {
		expect(isReadOnly(ctx())).toBe(false);
	});
});

describe("isDisabled", () => {
	it("returns true when ui:disabled is set", () => {
		expect(isDisabled(ctx({ ui: { "ui:disabled": true } }))).toBe(true);
	});
	it("returns false when not set", () => {
		expect(isDisabled(ctx())).toBe(false);
	});
});

describe("isEditable", () => {
	it("returns true when neither readonly nor disabled", () => {
		expect(isEditable(ctx())).toBe(true);
	});
	it("returns false when readonly", () => {
		expect(isEditable(ctx({ ui: { "ui:readonly": true } }))).toBe(false);
	});
	it("returns false when disabled", () => {
		expect(isEditable(ctx({ ui: { "ui:disabled": true } }))).toBe(false);
	});
	it("returns false when both readonly and disabled", () => {
		expect(
			isEditable(ctx({ ui: { "ui:readonly": true, "ui:disabled": true } })),
		).toBe(false);
	});
});

describe("isDisplayMode", () => {
	it("returns true when ui:displaymode is 'display'", () => {
		expect(isDisplayMode(ctx({ ui: { "ui:displaymode": "display" } }))).toBe(
			true,
		);
	});
	it("returns false when ui:displaymode is 'edit'", () => {
		expect(isDisplayMode(ctx({ ui: { "ui:displaymode": "edit" } }))).toBe(
			false,
		);
	});
	it("returns false when not set", () => {
		expect(isDisplayMode(ctx())).toBe(false);
	});
});

describe("inputTextOf", () => {
	it("shows the display value of a field the schema marks read-only", () => {
		expect(
			inputTextOf(
				ctx({
					schema: { type: "string", readOnly: true },
					value: "6816f79c,3d826bf0",
					displayValue: "System Administrator, Johnnie Rheaves",
				}),
			),
		).toBe("System Administrator, Johnnie Rheaves");
	});

	it("shows the value of an editable field", () => {
		expect(
			inputTextOf(ctx({ value: "typed", displayValue: "as loaded" })),
		).toBe("typed");
	});

	it("shows the value of a ui:readonly field, such as during a save", () => {
		expect(
			inputTextOf(
				ctx({
					ui: { "ui:readonly": true },
					value: "typed",
					displayValue: "as loaded",
				}),
			),
		).toBe("typed");
	});

	it("falls back to the value when there is no display value", () => {
		expect(
			inputTextOf(
				ctx({ schema: { type: "string", readOnly: true }, value: "x" }),
			),
		).toBe("x");
		expect(inputTextOf(ctx({ value: undefined }))).toBe("");
	});
});

describe("displayStringOf", () => {
	it("returns displayValue when present (takes priority over value)", () => {
		expect(
			displayStringOf(
				ctx({ displayValue: "Product Management", value: "sys_id_123" }),
			),
		).toBe("Product Management");
	});
	it("returns empty string for null value", () => {
		expect(displayStringOf(ctx({ value: null }))).toBe("");
	});
	it("returns empty string for undefined value", () => {
		expect(displayStringOf(ctx({ value: undefined }))).toBe("");
	});
	it("returns empty string for empty string value", () => {
		expect(displayStringOf(ctx({ value: "" }))).toBe("");
	});
	it("returns 'Yes' for boolean true", () => {
		expect(displayStringOf(ctx({ value: true }))).toBe("Yes");
	});
	it("returns 'No' for boolean false", () => {
		expect(displayStringOf(ctx({ value: false }))).toBe("No");
	});
	it("returns 'Yes' for string 'true'", () => {
		expect(displayStringOf(ctx({ value: "true" }))).toBe("Yes");
	});
	it("returns 'No' for string 'false'", () => {
		expect(displayStringOf(ctx({ value: "false" }))).toBe("No");
	});
	it("joins array values with comma", () => {
		expect(displayStringOf(ctx({ value: ["a", "b", "c"] }))).toBe("a, b, c");
	});
	it("converts non-string primitives to string", () => {
		expect(displayStringOf(ctx({ value: 42 }))).toBe("42");
	});
});

describe("optionsOf", () => {
	it("maps oneOf [{const, title}] to options", () => {
		const schema = {
			type: "string" as const,
			oneOf: [
				{ const: "human", title: "Human" },
				{ const: "machine", title: "Machine" },
			],
		};
		expect(optionsOf(schema)).toEqual([
			{ value: "human", label: "Human" },
			{ value: "machine", label: "Machine" },
		]);
	});
	it("maps enum + enumNames to options", () => {
		const schema = {
			type: "string" as const,
			enum: ["a", "b"],
			enumNames: ["Alpha", "Beta"],
		} as any;
		expect(optionsOf(schema)).toEqual([
			{ value: "a", label: "Alpha" },
			{ value: "b", label: "Beta" },
		]);
	});
	it("uses the enum value as label when enumNames is absent", () => {
		const schema = { type: "string" as const, enum: ["x"] } as any;
		expect(optionsOf(schema)).toEqual([{ value: "x", label: "x" }]);
	});
	it("uses const as label when a oneOf entry has no title", () => {
		expect(optionsOf({ oneOf: [{ const: "v" }] } as any)).toEqual([
			{ value: "v", label: "v" },
		]);
	});
	it("uses empty strings when a oneOf entry has neither const nor title", () => {
		expect(optionsOf({ oneOf: [{ type: "null" }] } as any)).toEqual([
			{ value: "", label: "" },
		]);
	});
	it("returns [] for a schema without options", () => {
		expect(optionsOf({ type: "string" })).toEqual([]);
	});
});

describe("hasOptions", () => {
	it("returns true for a non-empty oneOf", () => {
		expect(hasOptions({ oneOf: [{ const: "a" }] } as any)).toBe(true);
	});
	it("returns true for a non-empty enum", () => {
		expect(hasOptions({ enum: ["a"] } as any)).toBe(true);
	});
	it("returns true for an empty oneOf", () => {
		expect(hasOptions({ oneOf: [] } as any)).toBe(true);
	});
	it("returns true for an empty enum", () => {
		expect(hasOptions({ enum: [] } as any)).toBe(true);
	});
	it("returns false for a plain string schema", () => {
		expect(hasOptions({ type: "string" })).toBe(false);
	});
});

describe("withOptions", () => {
	it("replaces oneOf with the given options", () => {
		const schema = {
			type: "string" as const,
			oneOf: [{ const: "lan", title: "LAN" }],
		};
		expect(
			withOptions(schema, [
				{ value: "disk", label: "Disk" },
				{ value: "printer", label: "Printer" },
			]),
		).toEqual({
			type: "string",
			oneOf: [
				{ const: "disk", title: "Disk" },
				{ const: "printer", title: "Printer" },
			],
		});
	});

	it("strips enum/enumNames so the new oneOf wins deterministically", () => {
		const schema = {
			type: "string" as const,
			enum: ["a", "b"],
			enumNames: ["Alpha", "Beta"],
		} as any;
		const result = withOptions(schema, [{ value: "c", label: "Gamma" }]) as any;
		expect(result.enum).toBeUndefined();
		expect(result.enumNames).toBeUndefined();
		expect(optionsOf(result)).toEqual([{ value: "c", label: "Gamma" }]);
	});

	it("preserves other schema keys", () => {
		const schema = {
			type: "string" as const,
			title: "Subcategory",
			oneOf: [{ const: "lan", title: "LAN" }],
		};
		const result = withOptions(schema, [{ value: "disk", label: "Disk" }]);
		expect(result.title).toBe("Subcategory");
		expect(result.type).toBe("string");
	});

	it("produces an empty oneOf for an empty options list", () => {
		expect(withOptions({ type: "string" }, []).oneOf).toEqual([]);
	});
});
