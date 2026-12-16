import { describe, expect, it } from "vitest";
import type { UISchema, UISection } from "./walk";
import { visibleSections, walkSchema } from "./walk";

describe("walkSchema", () => {
	it("returns [] for a non-object schema", () => {
		expect(walkSchema({ type: "string" })).toEqual([]);
	});
	it("returns [] for an object schema without properties", () => {
		expect(walkSchema({ type: "object" })).toEqual([]);
	});
	it("returns one FieldSpec per property in declaration order", () => {
		const schema = {
			type: "object" as const,
			properties: {
				name: { type: "string" as const, title: "Name" },
				age: { type: "integer" as const },
			},
		};
		const fields = walkSchema(schema);
		expect(fields).toHaveLength(2);
		expect(fields[0].name).toBe("name");
		expect(fields[1].name).toBe("age");
	});
	it("marks fields listed in required as required: true", () => {
		const schema = {
			type: "object" as const,
			required: ["name"],
			properties: {
				name: { type: "string" as const },
				email: { type: "string" as const },
			},
		};
		const fields = walkSchema(schema);
		expect(fields.find((f) => f.name === "name")?.required).toBe(true);
		expect(fields.find((f) => f.name === "email")?.required).toBe(false);
	});
	it("attaches ui options from ui.fields", () => {
		const schema = {
			type: "object" as const,
			properties: { text: { type: "string" as const } },
		};
		const ui: UISchema = { fields: { text: { "ui:widget": "textarea" } } };
		const [field] = walkSchema(schema, ui);
		expect(field.ui).toEqual({ "ui:widget": "textarea" });
	});
	it("leaves ui undefined when ui.fields has no entry for the field", () => {
		const schema = {
			type: "object" as const,
			properties: { text: { type: "string" as const } },
		};
		expect(walkSchema(schema)[0].ui).toBeUndefined();
	});
	it("skips null / non-object entries in properties", () => {
		const schema = {
			type: "object" as const,
			properties: { real: { type: "string" as const }, bad: null } as any,
		};
		const fields = walkSchema(schema);
		expect(fields).toHaveLength(1);
		expect(fields[0].name).toBe("real");
	});
	it("carries the correct schema reference on each FieldSpec", () => {
		const nameProp = { type: "string" as const, title: "Name" };
		const schema = { type: "object" as const, properties: { name: nameProp } };
		expect(walkSchema(schema)[0].schema).toBe(nameProp);
	});
});

describe("visibleSections", () => {
	const section = (caption: string, rows: string[][][]): UISection => ({
		sysId: caption,
		caption,
		captionDisplay: caption,
		rows: rows.map((row) => row.map((fields) => ({ fields }))),
	});
	const hidden = { "ui:hidden": true };

	it("takes hidden fields out of their cells and keeps the cells", () => {
		const [main] = visibleSections([section("", [[["a", "b"], ["c"]]])], {
			b: hidden,
			c: hidden,
		});
		expect(main.rows).toEqual([[{ fields: ["a"] }, { fields: [] }]]);
	});

	it("drops a row whose fields are all hidden", () => {
		const [main] = visibleSections([section("", [[["a"]], [["b"], ["c"]]])], {
			b: hidden,
			c: hidden,
		});
		expect(main.rows).toEqual([[{ fields: ["a"] }]]);
	});

	it("drops a section whose fields are all hidden", () => {
		const out = visibleSections(
			[section("", [[["a"]]]), section("Resolution", [[["close_code"]]])],
			{ close_code: hidden },
		);
		expect(out.map((s) => s.caption)).toEqual([""]);
	});

	it("returns every field when nothing is hidden", () => {
		const sections = [section("", [[["a"], ["b"]]])];
		expect(visibleSections(sections)).toEqual(sections);
	});
});
