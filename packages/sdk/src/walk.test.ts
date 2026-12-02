import { describe, expect, it } from "vitest";
import type { UISchema } from "./walk";
import { walkSchema } from "./walk";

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
