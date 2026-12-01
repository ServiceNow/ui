import { describe, expect, it } from "vitest";
import { INTERNAL_TYPE_KEYWORD } from "../glide/reference";
import type { FieldSpec } from "../walk";
import {
	createValidationEngine,
	customFieldRule,
	type FieldRule,
	toFieldContext,
	validateForm,
} from "./engine";

function field(
	name: string,
	schema: FieldSpec["schema"],
	extra?: Partial<FieldSpec>,
): FieldSpec {
	return { name, schema, required: false, ...extra };
}

describe("createValidationEngine — default rules", () => {
	it("flags an empty required field (mandatory rule)", async () => {
		const engine = createValidationEngine();
		const result = await engine.validateForm(
			[field("name", { type: "string", title: "Name" }, { required: true })],
			{},
		);
		expect(result.valid).toBe(false);
		expect(result.fieldErrors.name).toEqual(["This field is required"]);
		expect(result.formMessages).toEqual([
			{
				message: "The following mandatory fields are not filled in: Name",
				level: "negative",
			},
		]);
	});

	it("flags a constraint violation (json-schema rule)", async () => {
		const engine = createValidationEngine();
		const result = await engine.validateForm(
			[field("email", { type: "string", format: "email", title: "Email" })],
			{ email: "nope" },
		);
		expect(result.fieldErrors.email).toEqual(["Enter a valid email address"]);
		expect(result.formMessages).toEqual([
			{
				message: "The following fields contain errors: Email",
				level: "negative",
			},
		]);
	});

	it("is valid when everything passes", async () => {
		const engine = createValidationEngine();
		const result = await engine.validateForm(
			[field("name", { type: "string" }, { required: true })],
			{ name: "Alice" },
		);
		expect(result).toEqual({ valid: true, fieldErrors: {}, formMessages: [] });
	});

	it("skips non-editable fields", async () => {
		const engine = createValidationEngine();
		const result = await engine.validateForm(
			[
				field(
					"a",
					{ type: "string" },
					{ required: true, ui: { "ui:readonly": true } },
				),
			],
			{},
		);
		expect(result.valid).toBe(true);
	});
});

describe("use() — inserting rules", () => {
	it("runs an inserted rule and merges its errors", async () => {
		const rule: FieldRule = {
			name: "custom",
			validate: (ctx) =>
				ctx.name === "x" && ctx.value === "bad"
					? { errors: ["nope"] }
					: undefined,
		};
		const engine = createValidationEngine().use(rule);
		const result = await engine.validateForm([field("x", { type: "string" })], {
			x: "bad",
		});
		expect(result.fieldErrors.x).toEqual(["nope"]);
	});

	it("remove() drops a rule", async () => {
		const engine = createValidationEngine();
		engine.use({ name: "z", validate: () => ({ errors: ["zap"] }) });
		engine.remove("z");
		const result = await engine.validateForm([field("x", { type: "string" })], {
			x: "hi",
		});
		expect(result.valid).toBe(true);
	});
});

describe("customFieldRule", () => {
	it("adds errors for its field without preventDefault", async () => {
		const engine = createValidationEngine().use(
			customFieldRule("name", ({ value }) =>
				value === "taken" ? "Name is taken" : null,
			),
		);
		const result = await engine.validateForm(
			[field("name", { type: "string" })],
			{ name: "taken" },
		);
		expect(result.fieldErrors.name).toEqual(["Name is taken"]);
	});

	it("preventDefault replaces built-in errors for that field only", async () => {
		// required + empty would normally yield the mandatory error; the custom
		// rule preventDefaults and returns its own message → replaces it.
		const engine = createValidationEngine().use(
			customFieldRule("name", ({ preventDefault }) => {
				preventDefault();
				return "custom only";
			}),
		);
		const result = await engine.validateForm(
			[field("name", { type: "string" }, { required: true })],
			{},
		);
		expect(result.fieldErrors.name).toEqual(["custom only"]);
	});

	it("preventDefault with no message clears the field (opt-out)", async () => {
		const engine = createValidationEngine().use(
			customFieldRule("name", ({ preventDefault }) => {
				preventDefault();
			}),
		);
		const result = await engine.validateForm(
			[field("name", { type: "string" }, { required: true })],
			{},
		);
		expect(result.valid).toBe(true);
	});

	it("skips a non-editable field, like the built-in rules", async () => {
		const engine = createValidationEngine().use(
			customFieldRule("name", () => "always invalid"),
		);
		const result = await engine.validateForm(
			[field("name", { type: "string" }, { ui: { "ui:readonly": true } })],
			{ name: "anything" },
		);
		expect(result.valid).toBe(true);
	});
});

describe("data-type rule (built-in, default-seeded)", () => {
	const phoneField = field("mobile_phone", {
		type: "string",
		title: "Mobile phone",
		["x-snc-internal-type" as any]: "ph_number",
	});

	it("validates ph_number fields by internal type", async () => {
		const engine = createValidationEngine();
		const bad = await engine.validateForm([phoneField], {
			mobile_phone: "abc",
		});
		expect(bad.fieldErrors.mobile_phone).toEqual(["Invalid number"]);
		const good = await engine.validateForm([phoneField], {
			mobile_phone: "555-1234",
		});
		expect(good.valid).toBe(true);
	});

	it("ignores internal types with no registered validator", async () => {
		const engine = createValidationEngine();
		const result = await engine.validateForm(
			[
				field("notes", {
					type: "string",
					["x-snc-internal-type" as any]: "string",
				}),
			],
			{ notes: "anything goes" },
		);
		expect(result.valid).toBe(true);
	});

	it("reads the internal type via the shared INTERNAL_TYPE_KEYWORD constant (matches transform.ts's writer)", async () => {
		const engine = createValidationEngine();
		const result = await engine.validateForm(
			[
				field("phone", {
					type: "string",
					[INTERNAL_TYPE_KEYWORD]: "ph_number",
				} as FieldSpec["schema"]),
			],
			{ phone: "abc" },
		);
		expect(result.fieldErrors.phone).toEqual(["Invalid number"]);
	});
});

describe("validateForm convenience + toFieldContext", () => {
	it("validateForm spins a default engine", async () => {
		const result = await validateForm(
			[field("name", { type: "string" }, { required: true })],
			{},
		);
		expect(result.fieldErrors.name).toEqual(["This field is required"]);
	});

	it("toFieldContext derives value / editable / internalType", () => {
		const ctx = toFieldContext(
			field("a", {
				type: "string",
				["x-snc-internal-type" as any]: "ph_number",
			}),
			{ a: "hi" },
		);
		expect(ctx.value).toBe("hi");
		expect(ctx.editable).toBe(true);
		expect(ctx.internalType).toBe("ph_number");
	});
});
