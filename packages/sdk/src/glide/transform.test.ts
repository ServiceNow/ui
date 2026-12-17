import type { JSONSchema7 } from "json-schema";
import { describe, expect, it } from "vitest";
import formLayoutFixture from "../__fixtures__/form-layout.json";
import { widgetKindOf } from "../widget-kind";
import { INTERNAL_TYPE_KEYWORD } from "./reference";
import { formLayoutToJsonSchema, formLayoutToUiSchema } from "./transform";
import type { FormLayout } from "./types";

// Cast via any — fixture predates optional fields (encodedRecord, fieldStates)
const layout = (formLayoutFixture as any).data.GlideLayout_Query
	.formLayout as FormLayout;

/* ─── formLayoutToJsonSchema ─── */

describe("formLayoutToJsonSchema — fixture (sys_user)", () => {
	it("returns an object schema", () => {
		const schema = formLayoutToJsonSchema(layout);
		expect(schema.type).toBe("object");
		expect(schema.properties).toBeDefined();
	});

	it("maps a string field with label + maxLength", () => {
		const schema = formLayoutToJsonSchema(layout);
		expect(schema.properties?.user_name).toMatchObject({
			type: "string",
			title: "User ID",
			maxLength: 40,
		});
	});

	it("maps a boolean field", () => {
		const schema = formLayoutToJsonSchema(layout);
		expect(schema.properties?.active).toMatchObject({
			type: "boolean",
			title: "Active",
		});
	});

	it("maps a boolean field with fieldHint as description", () => {
		const schema = formLayoutToJsonSchema(layout);
		expect((schema.properties?.password_needs_reset as any).description).toBe(
			"User will be prompted to change password at next login",
		);
	});

	it("maps an email field with format:email", () => {
		const schema = formLayoutToJsonSchema(layout);
		expect(schema.properties?.email).toMatchObject({
			type: "string",
			format: "email",
			maxLength: 100,
		});
	});

	it("maps a reference field with x-snc-reference extension", () => {
		const dept = (schema: ReturnType<typeof formLayoutToJsonSchema>) =>
			schema.properties?.department as any;
		const schema = formLayoutToJsonSchema(layout);
		expect(dept(schema).type).toBe("string");
		expect(dept(schema)["x-snc-reference"]).toMatchObject({
			table: "cmn_department",
		});
	});

	it("maps a choice field with oneOf options", () => {
		const schema = formLayoutToJsonSchema(layout);
		const identity = schema.properties?.identity_type as any;
		expect(identity.type).toBe("string");
		expect(Array.isArray(identity.oneOf)).toBe(true);
		expect(identity.oneOf).toContainEqual({ const: "human", title: "Human" });
		expect(identity.oneOf).toContainEqual({
			const: "machine",
			title: "Machine",
		});
	});

	it("maps a password field as plain string (widget hint is in ui schema)", () => {
		const schema = formLayoutToJsonSchema(layout);
		expect(schema.properties?.user_password).toMatchObject({
			type: "string",
			title: "Password",
			maxLength: 100,
		});
	});

	it("has no required fields when isMandatory is false and no fieldStates", () => {
		const schema = formLayoutToJsonSchema(layout);
		expect(schema.required ?? []).toHaveLength(0);
	});
});

function layoutWithInternalType(
	internalType: string,
	extras: Partial<(typeof layout.elementsData)[0]> = {},
): FormLayout {
	return {
		...layout,
		elementsData: [
			{
				name: "field",
				dictionary: {
					...layout.elementsData[0].dictionary,
					name: "field",
					label: "Field",
					internalType,
					type: internalType,
				},
				...extras,
			},
		],
	};
}

describe("formLayoutToJsonSchema — numeric and date internalTypes", () => {
	it("maps integer as type: integer", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("integer")).properties
				?.field,
		).toMatchObject({
			type: "integer",
			minimum: -2147483648,
			maximum: 2147483647,
		});
	});

	it("maps longint as type: integer", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("longint")).properties
				?.field,
		).toMatchObject({ type: "integer" });
	});

	it("maps decimal as type: number", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("decimal")).properties
				?.field,
		).toMatchObject({ type: "number" });
	});

	it("maps float as type: number", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("float")).properties?.field,
		).toMatchObject({ type: "number" });
	});

	it.each([
		"price",
		"currency",
	])("maps %s as a read-only string, to show the display value", (internalType) => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType(internalType)).properties
				?.field,
		).toMatchObject({ type: "string", readOnly: true });
	});

	it("maps glide_date as type: string, format: date", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("glide_date")).properties
				?.field,
		).toMatchObject({ type: "string", format: "date" });
	});

	it("maps glide_date_time as type: string, format: date-time", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("glide_date_time"))
				.properties?.field,
		).toMatchObject({ type: "string", format: "date-time" });
	});

	it("maps datetime (alias) as type: string, format: date-time", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("datetime")).properties
				?.field,
		).toMatchObject({ type: "string", format: "date-time" });
	});

	it("maps glide_time as type: string, format: time", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("glide_time")).properties
				?.field,
		).toMatchObject({ type: "string", format: "time" });
	});

	it("maps url as type: string, format: uri with maxLength", () => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType("url", { maxLength: 256 }))
				.properties?.field,
		).toMatchObject({ type: "string", format: "uri", maxLength: 256 });
	});

	it("attaches INTERNAL_TYPE_KEYWORD so the validation engine can match a data-type validator", () => {
		const prop = formLayoutToJsonSchema(layoutWithInternalType("phone"))
			.properties?.field as any;
		expect(prop[INTERNAL_TYPE_KEYWORD]).toBe("phone");
	});
});

describe("formLayoutToJsonSchema — edge cases", () => {
	it("marks sys_readonly as readOnly in the schema property", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "user_name",
					dictionary: {
						...layout.elementsData[0].dictionary,
						sys_readonly: true,
					},
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.user_name as any).readOnly).toBe(true);
	});

	it("marks a field the user can't write (canWrite: false) as readOnly and not required", () => {
		const modified: FormLayout = {
			...layout,
			fieldStates: [],
			elementsData: [
				{
					name: "user_name",
					dictionary: {
						...layout.elementsData[0].dictionary,
						canWrite: false,
						isMandatory: true,
						sys_readonly: false,
					},
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.user_name as any).readOnly).toBe(true);
		expect(schema.required ?? []).not.toContain("user_name");
	});

	it("marks a user_image field as readOnly and not required", () => {
		const modified: FormLayout = {
			...layout,
			fieldStates: [],
			elementsData: [
				{
					name: "photo",
					dictionary: {
						...layout.elementsData[0].dictionary,
						internalType: "user_image",
						canWrite: true,
						isMandatory: true,
						sys_readonly: false,
					},
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.photo as any).readOnly).toBe(true);
		expect(schema.required ?? []).not.toContain("photo");
		expect(widgetKindOf(schema.properties?.photo as any)).toBe("image");
	});

	it.each([
		"glide_list",
		"document_id",
		"conditions",
		"table_name",
		"glide_duration",
		"currency",
		"price",
	])("marks a %s field as readOnly and not required", (internalType) => {
		const modified: FormLayout = {
			...layout,
			fieldStates: [],
			elementsData: [
				{
					name: "raw",
					dictionary: {
						...layout.elementsData[0].dictionary,
						internalType,
						canWrite: true,
						isMandatory: true,
						sys_readonly: false,
					},
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.raw as any).readOnly).toBe(true);
		expect(schema.required ?? []).not.toContain("raw");
	});

	it("leaves an html field editable", () => {
		const modified: FormLayout = {
			...layout,
			fieldStates: [],
			elementsData: [
				{
					name: "body",
					dictionary: {
						...layout.elementsData[0].dictionary,
						internalType: "html",
						canWrite: true,
						sys_readonly: false,
					},
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.body as any).readOnly).toBeUndefined();
	});

	describe("a mandatory password2 field", () => {
		const secretLayout = (storedValue: string): FormLayout => ({
			...layout,
			fieldStates: [],
			recordValues: [
				{
					name: "secret",
					value: storedValue,
					displayValue: "",
					valuesList: [],
				},
			],
			elementsData: [
				{
					name: "secret",
					dictionary: {
						...layout.elementsData[0].dictionary,
						internalType: "password2",
						canWrite: true,
						isMandatory: true,
						sys_readonly: false,
					},
				},
			],
		});

		it("isn't required when the record stores a secret", () => {
			expect(
				formLayoutToJsonSchema(secretLayout("ciphertext")).required ?? [],
			).not.toContain("secret");
		});

		it("is required when the record stores no secret", () => {
			expect(formLayoutToJsonSchema(secretLayout("")).required).toContain(
				"secret",
			);
		});
	});

	it("leaves a field the user can write (canWrite: true) editable and required", () => {
		const modified: FormLayout = {
			...layout,
			fieldStates: [],
			elementsData: [
				{
					name: "user_name",
					dictionary: {
						...layout.elementsData[0].dictionary,
						canWrite: true,
						isMandatory: true,
						sys_readonly: false,
					},
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.user_name as any).readOnly).toBeFalsy();
		expect(schema.required ?? []).toContain("user_name");
	});

	it("adds a field to required when isMandatory is true and not read-only", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "user_name",
					dictionary: {
						...layout.elementsData[0].dictionary,
						isMandatory: true,
						sys_readonly: false,
					},
				},
			],
		};
		expect(formLayoutToJsonSchema(modified).required).toContain("user_name");
	});

	it("fieldStates.mandatory overrides dictionary.isMandatory (false → required)", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "user_name",
					dictionary: {
						...layout.elementsData[0].dictionary,
						isMandatory: false,
					},
				},
			],
			fieldStates: [
				{ name: "user_name", mandatory: true, readonly: false, hidden: false },
			],
		};
		expect(formLayoutToJsonSchema(modified).required).toContain("user_name");
	});

	it("fieldStates.readonly prevents a mandatory field from entering required", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "user_name",
					dictionary: {
						...layout.elementsData[0].dictionary,
						isMandatory: true,
						sys_readonly: false,
					},
				},
			],
			fieldStates: [
				{ name: "user_name", mandatory: true, readonly: true, hidden: false },
			],
		};
		expect(formLayoutToJsonSchema(modified).required ?? []).not.toContain(
			"user_name",
		);
	});

	it("handles empty elementsData without error", () => {
		const empty: FormLayout = { ...layout, elementsData: [] };
		const schema = formLayoutToJsonSchema(empty);
		expect(schema.properties).toEqual({});
		expect(schema.required).toBeUndefined();
	});

	it("falls back to dict.name as title when dict.label is empty", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "unlabeled",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "unlabeled",
						label: "",
						internalType: "string",
						type: "string",
					},
				},
			],
		};
		expect(
			(formLayoutToJsonSchema(modified).properties?.unlabeled as any).title,
		).toBe("unlabeled");
	});

	it("treats empty reference string as plain string in formLayoutToJsonSchema", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "ref",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "ref",
						label: "Ref",
						internalType: "reference",
						type: "reference",
					},
					reference: "",
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.ref as any)?.type).toBe("string");
		expect((schema.properties?.ref as any)["x-snc-reference"]).toBeUndefined();
	});

	it("identifies reference element when internalType differs but dict.type is 'reference'", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "dept",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "dept",
						label: "Dept",
						internalType: "glide_list",
						type: "reference",
					},
					reference: "cmn_department",
				},
			],
		};
		expect(
			(formLayoutToJsonSchema(modified).properties?.dept as any)[
				"x-snc-reference"
			],
		).toBeDefined();
	});

	it("uses dependentOnField (element-level) when set", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "sub",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "sub",
						label: "Sub",
						internalType: "reference",
						type: "reference",
					},
					dependentOnField: "category",
					reference: "sc_cat_item",
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect((schema.properties?.sub as any)["x-snc-dependent"]).toMatchObject({
			field: "category",
		});
	});

	it("includes table in x-snc-dependent when dependentTable is set", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "subcategory",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "subcategory",
						label: "Subcategory",
						internalType: "string",
						dependentField: "category",
						dependentTable: "sc_category",
					},
					choices: [{ value: "email", displayValue: "Email" }],
				},
			],
		};
		expect(
			(formLayoutToJsonSchema(modified).properties?.subcategory as any)[
				"x-snc-dependent"
			],
		).toMatchObject({
			field: "category",
			table: "sc_category",
		});
	});

	it("maps field with empty internalType and type as plain string (default)", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "custom",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "custom",
						label: "Custom",
						internalType: "",
						type: "",
						maxLength: 0,
					},
				},
			],
		};
		const prop = formLayoutToJsonSchema(modified).properties?.custom as any;
		expect(prop.type).toBe("string");
		expect(prop.maxLength).toBeUndefined();
	});

	it("handles null fieldStates without error", () => {
		const modified: FormLayout = { ...layout, fieldStates: null as any };
		expect(formLayoutToJsonSchema(modified).required ?? []).toHaveLength(0);
	});

	it("skips fieldState entries with no name", () => {
		const modified: FormLayout = {
			...layout,
			fieldStates: [
				{ name: "", mandatory: true, readonly: false, hidden: false },
			],
		};
		expect(formLayoutToJsonSchema(modified).required ?? []).toHaveLength(0);
	});

	it.each([
		"journal_input",
		"journal_list",
		"html",
		"script",
		"script_plain",
		"xml",
		"password2",
	])("maps %s as plain string type", (internalType) => {
		expect(
			formLayoutToJsonSchema(layoutWithInternalType(internalType)).properties
				?.field,
		).toMatchObject({ type: "string" });
	});

	it("uses 'name' as displayField default when referenceKey is absent", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "dept",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "dept",
						label: "Department",
						internalType: "reference",
						type: "reference",
					},
					reference: "cmn_department",
					// no referenceKey
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		expect(
			(schema.properties?.dept as any)["x-snc-reference"].displayField,
		).toBe("name");
	});

	it("handles null elementsData in formLayoutToJsonSchema", () => {
		const nullEl: FormLayout = { ...layout, elementsData: null as any };
		expect(formLayoutToJsonSchema(nullEl).properties).toEqual({});
	});

	it("omits maxLength when url field has zero maxLength", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "link",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "link",
						label: "Link",
						internalType: "url",
						type: "url",
						maxLength: 0,
					},
				},
			],
		};
		const prop = formLayoutToJsonSchema(modified).properties?.link as any;
		expect(prop.format).toBe("uri");
		expect(prop.maxLength).toBeUndefined();
	});

	it("omits maxLength when email field has zero maxLength", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "email2",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "email2",
						label: "Email 2",
						internalType: "email",
						type: "email",
						maxLength: 0,
					},
				},
			],
		};
		const prop = formLayoutToJsonSchema(modified).properties?.email2 as any;
		expect(prop.format).toBe("email");
		expect(prop.maxLength).toBeUndefined();
	});

	it("omits maxLength when journal-type field has zero maxLength", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "notes",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "notes",
						label: "Notes",
						internalType: "journal",
						type: "journal",
						maxLength: 0,
					},
				},
			],
		};
		const prop = formLayoutToJsonSchema(modified).properties?.notes as any;
		expect(prop.type).toBe("string");
		expect(prop.maxLength).toBeUndefined();
	});

	it("omits maxLength from default string schema when maxLength is zero", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "custom",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "custom",
						label: "Custom",
						internalType: "phone",
						type: "phone",
						maxLength: 0,
					},
				},
			],
		};
		const prop = formLayoutToJsonSchema(modified).properties?.custom as any;
		expect(prop.type).toBe("string");
		expect(prop.maxLength).toBeUndefined();
	});

	it("attaches DEPENDENT_KEYWORD for a dependent choice field", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "subcategory",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "subcategory",
						label: "Subcategory",
						internalType: "string",
						dependentField: "category",
					},
					choices: [{ value: "email", displayValue: "Email" }],
				},
			],
		};
		const schema = formLayoutToJsonSchema(modified);
		const sub = schema.properties?.subcategory as any;
		expect(sub["x-snc-dependent"]).toMatchObject({ field: "category" });
	});

	it("keeps a dependent choice field with no choices a select", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "subcategory",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "subcategory",
						label: "Subcategory",
						type: "choice",
						internalType: "string",
						dependentField: "category",
					},
					choices: [],
				},
			],
		};
		const sub = formLayoutToJsonSchema(modified).properties
			?.subcategory as JSONSchema7;
		expect(sub.oneOf).toEqual([]);
		expect(widgetKindOf(sub)).toBe("select");
	});
});

/* ─── formLayoutToUiSchema ─── */

describe("formLayoutToUiSchema — fixture (sys_user)", () => {
	it("returns a ui schema with fields and layout sections", () => {
		const ui = formLayoutToUiSchema(layout);
		expect(ui.fields).toBeDefined();
		expect(ui.layout?.sections).toHaveLength(1);
	});

	it("sets ui:widget=password for the password field", () => {
		expect(formLayoutToUiSchema(layout).fields?.user_password).toMatchObject({
			"ui:widget": "password",
		});
	});

	it("does not set widget hints for a plain string field", () => {
		expect(formLayoutToUiSchema(layout).fields?.user_name).toBeUndefined();
	});

	it("maps sectionLayout to ui.layout.sections", () => {
		const ui = formLayoutToUiSchema(layout);
		const section = ui.layout?.sections[0];
		expect(section?.captionDisplay).toBe("User");
		expect(section?.rows).toHaveLength(1);
		expect(section?.rows[0]).toHaveLength(2); // two cells in the row
		expect(section?.rows[0][0].fields).toContain("user_name");
	});
});

describe("formLayoutToUiSchema — edge cases", () => {
	it("sets ui:widget=textarea and ui:options.rows for html type", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "comments",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "comments",
						label: "Comments",
						internalType: "html",
					},
					defaultRows: 6,
				},
			],
		};
		expect(formLayoutToUiSchema(modified).fields?.comments).toMatchObject({
			"ui:widget": "textarea",
			"ui:options": { rows: 6 },
		});
	});

	it("defaults textarea rows to 4 when defaultRows is absent", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "notes",
					dictionary: {
						...layout.elementsData[0].dictionary,
						name: "notes",
						internalType: "journal",
					},
				},
			],
		};
		expect(
			formLayoutToUiSchema(modified).fields?.notes?.["ui:options"],
		).toEqual({ rows: 4 });
	});

	it("handles empty sectionLayout without error", () => {
		const empty: FormLayout = { ...layout, sectionLayout: [] };
		expect(formLayoutToUiSchema(empty).layout?.sections).toEqual([]);
	});

	it("handles null sectionLayout in formLayoutToUiSchema", () => {
		const withNull: FormLayout = { ...layout, sectionLayout: null as any };
		expect(formLayoutToUiSchema(withNull).layout?.sections).toEqual([]);
	});

	it("defaults section rows to [] when rows is null", () => {
		const withNullRows: FormLayout = {
			...layout,
			sectionLayout: [
				{
					sysId: "s1",
					caption: "Section",
					captionDisplay: "Section",
					rows: null as any,
				},
			],
		};
		expect(formLayoutToUiSchema(withNullRows).layout?.sections[0].rows).toEqual(
			[],
		);
	});

	it("handles null elementsData in formLayoutToUiSchema", () => {
		const withNull: FormLayout = { ...layout, elementsData: null as any };
		expect(formLayoutToUiSchema(withNull).fields).toEqual({});
	});

	it("handles empty internalType and type in formLayoutToUiSchema", () => {
		const modified: FormLayout = {
			...layout,
			elementsData: [
				{
					name: "field",
					dictionary: {
						...layout.elementsData[0].dictionary,
						internalType: "",
						type: "",
					},
				},
			],
		};
		// t = "" → not in MULTILINE_TYPES, not "password" → no widget hints
		expect(formLayoutToUiSchema(modified).fields?.field).toBeUndefined();
	});
});
