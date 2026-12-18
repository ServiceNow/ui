import { describe, expect, it } from "vitest";
import {
	dataToWriteValues,
	losesIntegerPrecision,
	omitUnsavedFields,
	recordValuesToData,
	recordValuesToDisplayValues,
} from "./coerce";
import type { ElementData, RecordValue } from "./types";

function makeEl(
	name: string,
	internalType: string,
	extras: Partial<ElementData> = {},
): ElementData {
	return {
		name,
		dictionary: {
			type: internalType,
			name,
			label: name,
			fieldHint: "",
			canWrite: true,
			canRead: true,
			canCreate: true,
			internalType,
			isMandatory: false,
			sys_readonly: false,
			attributes: [],
			scope: "global",
			schemaTableName: "incident",
			maxLength: 40,
		},
		...extras,
	};
}

function rv(name: string, value: string, displayValue = ""): RecordValue {
	return { name, value, displayValue, valuesList: [] };
}

describe("recordValuesToData — type coercion", () => {
	it("returns a string for internalType 'string'", () => {
		const result = recordValuesToData(
			[rv("title", "Hello")],
			[makeEl("title", "string")],
		);
		expect(result.title).toBe("Hello");
	});

	it("coerces 'true' to boolean true", () => {
		expect(
			recordValuesToData([rv("active", "true")], [makeEl("active", "boolean")])
				.active,
		).toBe(true);
	});

	it("coerces 'false' to boolean false", () => {
		expect(
			recordValuesToData([rv("active", "false")], [makeEl("active", "boolean")])
				.active,
		).toBe(false);
	});

	it("coerces '1' to boolean true", () => {
		expect(
			recordValuesToData([rv("flag", "1")], [makeEl("flag", "boolean")]).flag,
		).toBe(true);
	});

	it("coerces an integer string to a number", () => {
		expect(
			recordValuesToData([rv("priority", "3")], [makeEl("priority", "integer")])
				.priority,
		).toBe(3);
	});

	it("returns undefined for a non-finite integer string", () => {
		const result = recordValuesToData(
			[rv("priority", "not-a-number")],
			[makeEl("priority", "integer")],
		);
		expect(result.priority).toBeUndefined();
	});

	it("coerces a decimal string to a number", () => {
		expect(
			recordValuesToData([rv("amount", "3.14")], [makeEl("amount", "decimal")])
				.amount,
		).toBe(3.14);
	});

	it("normalizes datetime space separator to T", () => {
		expect(
			recordValuesToData(
				[rv("opened_at", "2026-01-15 09:30:00")],
				[makeEl("opened_at", "glide_date_time")],
			).opened_at,
		).toBe("2026-01-15T09:30:00");
	});

	it("keeps a glide_time as a bare time of day", () => {
		expect(
			recordValuesToData(
				[rv("start_time1", "01:30:00")],
				[makeEl("start_time1", "glide_time")],
			).start_time1,
		).toBe("01:30:00");
	});

	it("drops the date from a glide_time that arrives with one", () => {
		expect(
			recordValuesToData(
				[rv("start_time1", "1970-01-01 01:30:00")],
				[makeEl("start_time1", "glide_time")],
			).start_time1,
		).toBe("01:30:00");
	});

	it("omits fields with empty string value", () => {
		const result = recordValuesToData(
			[rv("title", "")],
			[makeEl("title", "string")],
		);
		expect("title" in result).toBe(false);
	});

	it("omits fields with null-ish value", () => {
		const result = recordValuesToData(
			[{ name: "title", value: null as any, displayValue: "", valuesList: [] }],
			[makeEl("title", "string")],
		);
		expect("title" in result).toBe(false);
	});

	it("keeps choice field value as a string", () => {
		const el = makeEl("status", "choice", {
			choices: [{ value: "1", displayValue: "Open" }],
		});
		expect(recordValuesToData([rv("status", "1")], [el]).status).toBe("1");
	});

	it("keeps reference field value as a string (sys_id)", () => {
		const el = makeEl("dept", "reference", { reference: "cmn_department" });
		expect(recordValuesToData([rv("dept", "abc123")], [el]).dept).toBe(
			"abc123",
		);
	});

	it("treats a reference field with empty reference string as non-reference", () => {
		// reference: "" → isReferenceField returns false → falls to default switch case
		const el = makeEl("dept", "reference", { reference: "" });
		expect(recordValuesToData([rv("dept", "abc123")], [el]).dept).toBe(
			"abc123",
		);
	});

	it("falls back to dict.type when internalType is empty", () => {
		const el: ElementData = {
			name: "n",
			dictionary: {
				type: "integer",
				name: "n",
				label: "n",
				fieldHint: "",
				canWrite: true,
				canRead: true,
				canCreate: true,
				internalType: "",
				isMandatory: false,
				sys_readonly: false,
				attributes: [],
				scope: "global",
				schemaTableName: "t",
				maxLength: 40,
			},
		};
		expect(recordValuesToData([rv("n", "7")], [el]).n).toBe(7);
	});

	it("coerces a float string to a number", () => {
		expect(recordValuesToData([rv("r", "1.5")], [makeEl("r", "float")]).r).toBe(
			1.5,
		);
	});

	it("keeps a currency value as a string", () => {
		expect(
			recordValuesToData([rv("c", "99.99")], [makeEl("c", "currency")]).c,
		).toBe("99.99");
	});

	it("keeps a price value as a string", () => {
		expect(
			recordValuesToData([rv("p", "49.95")], [makeEl("p", "price")]).p,
		).toBe("49.95");
	});

	it("returns undefined for a non-finite float", () => {
		expect(
			recordValuesToData([rv("r", "not-a-number")], [makeEl("r", "float")]).r,
		).toBeUndefined();
	});

	it("normalizes datetime (alias) space separator to T", () => {
		expect(
			recordValuesToData(
				[rv("created", "2026-01-15 09:30:00")],
				[makeEl("created", "datetime")],
			).created,
		).toBe("2026-01-15T09:30:00");
	});

	it("returns {} for null recordValues", () => {
		expect(recordValuesToData(null as any, [])).toEqual({});
	});

	it("identifies reference when internalType differs but dict.type is 'reference'", () => {
		// Covers the || right-side branch in isReferenceField (internalType !== "reference")
		const el: ElementData = {
			name: "dept",
			dictionary: {
				type: "reference",
				name: "dept",
				label: "dept",
				fieldHint: "",
				canWrite: true,
				canRead: true,
				canCreate: true,
				internalType: "glide_list",
				isMandatory: false,
				sys_readonly: false,
				attributes: [],
				scope: "global",
				schemaTableName: "incident",
				maxLength: 40,
			},
			reference: "cmn_department",
		};
		expect(recordValuesToData([rv("dept", "abc")], [el]).dept).toBe("abc");
	});

	it("falls back to empty string type when both internalType and type are absent", () => {
		// Covers the || "" fallback in coerceValue — hits default switch case
		const el: ElementData = {
			name: "x",
			dictionary: {
				type: "",
				name: "x",
				label: "x",
				fieldHint: "",
				canWrite: true,
				canRead: true,
				canCreate: true,
				internalType: "",
				isMandatory: false,
				sys_readonly: false,
				attributes: [],
				scope: "global",
				schemaTableName: "t",
				maxLength: 40,
			},
		};
		expect(recordValuesToData([rv("x", "raw")], [el]).x).toBe("raw");
	});

	it("surfaces unknown element values as raw strings", () => {
		const result = recordValuesToData([rv("extra", "raw")], []);
		expect(result.extra).toBe("raw");
	});

	it("omits unknown element when its value is empty", () => {
		const result = recordValuesToData([rv("extra", "")], []);
		expect("extra" in result).toBe(false);
	});
});

describe("losesIntegerPrecision", () => {
	it.each([
		"9007199254740993",
		"-9007199254740993",
		"009007199254740993",
		"1152921504606846976",
		"1000000000000000000000",
	])("is true for %s", (text) => {
		expect(losesIntegerPrecision(text)).toBe(true);
	});

	it.each([
		"9007199254740992",
		"-42",
		"09007199254740992",
		"1.5",
		"1e21",
		"",
	])("is false for %s", (text) => {
		expect(losesIntegerPrecision(text)).toBe(false);
	});
});

describe("password2 fields", () => {
	it("leaves the stored value out of the data", () => {
		expect(
			recordValuesToData(
				[rv("secret", "\uFDDEciphertext", "**********")],
				[makeEl("secret", "password2")],
			),
		).toEqual({});
	});

	it("keeps the masked display value", () => {
		expect(
			recordValuesToDisplayValues([
				rv("secret", "\uFDDEciphertext", "**********"),
			]),
		).toEqual({ secret: "**********" });
	});

	it("drops the mask of a field that stores no secret", () => {
		expect(
			recordValuesToDisplayValues(
				[
					rv("secret", "", "**********"),
					rv("stored", "\uFDDEciphertext", "**********"),
				],
				[makeEl("secret", "password2"), makeEl("stored", "password2")],
			),
		).toEqual({ stored: "**********" });
	});

	it("drops the mask of a one-way password field, which always loads empty", () => {
		expect(
			recordValuesToDisplayValues(
				[rv("user_password", "", "********")],
				[makeEl("user_password", "password")],
			),
		).toEqual({});
	});
});

describe("omitUnsavedFields", () => {
	const schema = {
		type: "object" as const,
		properties: {
			watchers: {
				type: "string" as const,
				"x-snc-internal-type": "glide_list",
			},
			target: { type: "string" as const, "x-snc-internal-type": "document_id" },
			filter: { type: "string" as const, "x-snc-internal-type": "conditions" },
			table: { type: "string" as const, "x-snc-internal-type": "table_name" },
			duration: {
				type: "string" as const,
				"x-snc-internal-type": "glide_duration",
			},
			secret: { type: "string" as const, "x-snc-internal-type": "password2" },
			body: { type: "string" as const, "x-snc-internal-type": "html" },
			name: { type: "string" as const },
		},
	};

	it("drops fields the form has no widget for", () => {
		expect(
			omitUnsavedFields(
				{
					watchers: "a,b",
					target: "abc",
					filter: "active=true",
					table: "incident",
					duration: "1 03:04:05",
					body: "<p>x</p>",
					name: "Lab",
				},
				schema,
			),
		).toEqual({ body: "<p>x</p>", name: "Lab" });
	});

	it("drops an empty password2 field, so the stored secret stays", () => {
		expect(omitUnsavedFields({ secret: "" }, schema)).toEqual({});
		expect(omitUnsavedFields({ secret: undefined }, schema)).toEqual({});
	});

	it("keeps a password2 field the user typed in", () => {
		expect(omitUnsavedFields({ secret: "n3w" }, schema)).toEqual({
			secret: "n3w",
		});
	});

	it("is applied by dataToWriteValues", () => {
		expect(
			dataToWriteValues({ watchers: "a", secret: "", name: "Lab" }, schema),
		).toEqual({ name: "Lab" });
	});
});

describe("recordValuesToDisplayValues", () => {
	it("indexes non-empty display values by name", () => {
		const display = recordValuesToDisplayValues([
			rv("dept", "abc123", "Product Management"),
			rv("user_name", "abel.tuter", "abel.tuter"),
		]);
		expect(display.dept).toBe("Product Management");
		expect(display.user_name).toBe("abel.tuter");
	});

	it("omits entries with null displayValue", () => {
		const display = recordValuesToDisplayValues([
			{ name: "photo", value: "", displayValue: null as any, valuesList: [] },
		]);
		expect("photo" in display).toBe(false);
	});

	it("omits entries with empty string displayValue", () => {
		const display = recordValuesToDisplayValues([rv("field", "val", "")]);
		expect("field" in display).toBe(false);
	});

	it("returns {} for an empty array", () => {
		expect(recordValuesToDisplayValues([])).toEqual({});
	});

	it("returns {} for null recordValues", () => {
		expect(recordValuesToDisplayValues(null as any)).toEqual({});
	});
});

describe("dataToWriteValues", () => {
	const schema = {
		type: "object" as const,
		properties: {
			opened_at: { type: "string" as const, format: "date-time" },
			start_time: { type: "string" as const, format: "time" },
			name: { type: "string" as const },
		},
	};

	it("adds seconds to date-times and times", () => {
		expect(
			dataToWriteValues(
				{ opened_at: "2026-08-18T11:00", start_time: "02:15", name: "12:30" },
				schema,
			),
		).toEqual({
			opened_at: "2026-08-18 11:00:00",
			start_time: "02:15:00",
			name: "12:30",
		});
	});

	it("writes every number as plain decimal text", () => {
		expect(
			dataToWriteValues(
				{ a: 1e-7, b: 1e21, c: 1.5, d: -2.5e-7, e: -0 },
				schema,
			),
		).toEqual({
			a: "0.0000001",
			b: "1000000000000000000000",
			c: "1.5",
			d: "-0.00000025",
			e: "0",
		});
	});

	it("leaves values that already have seconds or aren't strings", () => {
		expect(
			dataToWriteValues({ start_time: "02:15:30", other: true }, schema),
		).toEqual({ start_time: "02:15:30", other: true });
	});
});
