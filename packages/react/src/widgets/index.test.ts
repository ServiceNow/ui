import { describe, expect, it } from "vitest";
import { booleanWidget } from "./Boolean";
import { emailWidget } from "./Email";
import { fallbackWidget } from "./Fallback";
import { resolveWidget } from "./index";
import { referenceWidget } from "./Reference";
import { stringWidget } from "./String";
import { textareaWidget } from "./Textarea";
import { timeWidget } from "./Time";

describe("resolveWidget", () => {
	it("maps each schema to its built-in widget", () => {
		expect(resolveWidget({ type: "string" })).toBe(stringWidget);
		expect(resolveWidget({ type: "boolean" })).toBe(booleanWidget);
		expect(resolveWidget({ type: "string", format: "email" })).toBe(
			emailWidget,
		);
		expect(resolveWidget({ type: "string", format: "time" })).toBe(timeWidget);
		expect(resolveWidget({ type: "string" }, { "ui:widget": "textarea" })).toBe(
			textareaWidget,
		);
		expect(
			resolveWidget({ type: "string", "x-snc-reference": {} } as never),
		).toBe(referenceWidget);
	});

	it("falls back for schemas no built-in covers", () => {
		expect(resolveWidget({ type: "object" })).toBe(fallbackWidget);
	});
});
