import { describe, expect, it } from "vitest";
import { booleanTester } from "./Boolean";
import { dateTester } from "./Date";
import { datetimeTester } from "./DateTime";
import { emailTester } from "./Email";
import { numberTester } from "./Number";
import { passwordTester } from "./Password";
import { radioTester } from "./Radio";
import { referenceTester } from "./Reference";
import { selectTester } from "./Select";
import { stringTester } from "./String";
import { textareaTester } from "./Textarea";
import { urlTester } from "./Url";

describe("booleanTester", () => {
	it("returns 5 for boolean type", () => {
		expect(booleanTester({ type: "boolean" })).toBe(5);
	});
	it("returns false for non-boolean type", () => {
		expect(booleanTester({ type: "string" })).toBe(false);
	});
	it("returns false for undefined schema", () => {
		expect(booleanTester(undefined as never)).toBe(false);
	});
});

describe("stringTester", () => {
	it("returns 1 for string type", () => {
		expect(stringTester({ type: "string" })).toBe(1);
	});
	it("returns false for non-string type", () => {
		expect(stringTester({ type: "integer" })).toBe(false);
	});
});

describe("numberTester", () => {
	it("returns 5 for integer type", () => {
		expect(numberTester({ type: "integer" })).toBe(5);
	});
	it("returns 5 for number type", () => {
		expect(numberTester({ type: "number" })).toBe(5);
	});
	it("returns false for string type", () => {
		expect(numberTester({ type: "string" })).toBe(false);
	});
	it("returns false for integer with enum (has options)", () => {
		expect(numberTester({ type: "integer", enum: [1, 2, 3] })).toBe(false);
	});
	it("returns false for null schema", () => {
		expect(numberTester(null as never)).toBe(false);
	});
});

describe("dateTester", () => {
	it("returns 10 for string+date format", () => {
		expect(dateTester({ type: "string", format: "date" })).toBe(10);
	});
	it("returns false for non-date format", () => {
		expect(dateTester({ type: "string", format: "email" })).toBe(false);
	});
	it("returns false for non-string type", () => {
		expect(dateTester({ type: "integer", format: "date" } as never)).toBe(
			false,
		);
	});
});

describe("datetimeTester", () => {
	it("returns 10 for string+date-time format", () => {
		expect(datetimeTester({ type: "string", format: "date-time" })).toBe(10);
	});
	it("returns false for date-only format", () => {
		expect(datetimeTester({ type: "string", format: "date" })).toBe(false);
	});
});

describe("emailTester", () => {
	it("returns 10 for string+email format", () => {
		expect(emailTester({ type: "string", format: "email" })).toBe(10);
	});
	it("returns false for missing format", () => {
		expect(emailTester({ type: "string" })).toBe(false);
	});
});

describe("urlTester", () => {
	it("returns 10 for uri format", () => {
		expect(urlTester({ type: "string", format: "uri" })).toBe(10);
	});
	it("returns 10 for url format", () => {
		expect(urlTester({ type: "string", format: "url" })).toBe(10);
	});
	it("returns false for other formats", () => {
		expect(urlTester({ type: "string", format: "email" })).toBe(false);
	});
});

describe("passwordTester", () => {
	it("returns 20 for string with ui:widget=password", () => {
		expect(
			passwordTester({ type: "string" }, { "ui:widget": "password" }),
		).toBe(20);
	});
	it("returns false without ui:widget", () => {
		expect(passwordTester({ type: "string" })).toBe(false);
	});
	it("returns false for non-string type", () => {
		expect(
			passwordTester({ type: "integer" } as never, { "ui:widget": "password" }),
		).toBe(false);
	});
});

describe("textareaTester", () => {
	it("returns 20 for ui:widget=textarea", () => {
		expect(
			textareaTester({ type: "string" }, { "ui:widget": "textarea" }),
		).toBe(20);
	});
	it("returns 20 for string with maxLength > 255 and no explicit widget", () => {
		expect(textareaTester({ type: "string", maxLength: 1000 })).toBe(20);
	});
	it("returns false for string with maxLength <= 255", () => {
		expect(textareaTester({ type: "string", maxLength: 100 })).toBe(false);
	});
	it("returns false for non-string type", () => {
		expect(textareaTester({ type: "integer" })).toBe(false);
	});
	it("returns false when another ui:widget is set (not textarea)", () => {
		expect(
			textareaTester(
				{ type: "string", maxLength: 1000 },
				{ "ui:widget": "custom" },
			),
		).toBe(false);
	});
});

describe("selectTester", () => {
	it("returns 5 for schema with enum", () => {
		expect(selectTester({ type: "string", enum: ["a", "b"] })).toBe(5);
	});
	it("returns 5 for schema with oneOf", () => {
		expect(selectTester({ oneOf: [{ const: "a", title: "Option A" }] })).toBe(
			5,
		);
	});
	it("returns false for schema without options", () => {
		expect(selectTester({ type: "string" })).toBe(false);
	});
});

describe("radioTester", () => {
	it("returns 20 for enum schema with ui:widget=radio", () => {
		expect(
			radioTester(
				{ type: "string", enum: ["a", "b"] },
				{ "ui:widget": "radio" },
			),
		).toBe(20);
	});
	it("returns false for schema without options", () => {
		expect(radioTester({ type: "string" }, { "ui:widget": "radio" })).toBe(
			false,
		);
	});
	it("returns false for enum schema without ui:widget=radio", () => {
		expect(radioTester({ type: "string", enum: ["a", "b"] })).toBe(false);
	});
});

describe("referenceTester", () => {
	it("returns 50 for schema with x-snc-reference", () => {
		expect(referenceTester({ "x-snc-reference": {} } as never)).toBe(50);
	});
	it("returns false for schema without x-snc-reference", () => {
		expect(referenceTester({ type: "string" })).toBe(false);
	});
	it("returns false for null schema", () => {
		expect(referenceTester(null as never)).toBe(false);
	});
});
