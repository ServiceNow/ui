import { describe, expect, it } from "vitest";
import { containsOnlyChars, DATA_TYPE_VALIDATORS } from "./dataTypeRules";

describe("containsOnlyChars", () => {
	it("is true only when every char is in the allowed set", () => {
		expect(containsOnlyChars("0123456789", "12345")).toBe(true);
		expect(containsOnlyChars("0123456789", "12a45")).toBe(false);
		expect(containsOnlyChars("abc", "")).toBe(true);
	});
});

describe("DATA_TYPE_VALIDATORS.ph_number", () => {
	const phone = DATA_TYPE_VALIDATORS.ph_number;

	it("accepts phone-like values", () => {
		expect(phone("+1 (555) 123-4567")).toBeNull();
		expect(phone("555-1234")).toBeNull();
	});

	it("rejects values with letters", () => {
		expect(phone("abc")).toBe("Invalid number");
		expect(phone("555x")).toBe("Invalid number");
	});
});
