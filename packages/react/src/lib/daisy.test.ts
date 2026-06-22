import { afterEach, describe, expect, it } from "vitest";
import { DAISY_MAP, isDaisyEnabled, setDaisyEnabled } from "./daisy";

afterEach(() => {
	setDaisyEnabled(false);
});

describe("isDaisyEnabled", () => {
	it("returns false by default", () => {
		expect(isDaisyEnabled()).toBe(false);
	});

	it("returns true after setDaisyEnabled(true)", () => {
		setDaisyEnabled(true);
		expect(isDaisyEnabled()).toBe(true);
	});

	it("returns false after toggling back", () => {
		setDaisyEnabled(true);
		setDaisyEnabled(false);
		expect(isDaisyEnabled()).toBe(false);
	});
});

describe("setDaisyEnabled", () => {
	it("enables the flag", () => {
		setDaisyEnabled(true);
		expect(isDaisyEnabled()).toBe(true);
	});

	it("disables the flag", () => {
		setDaisyEnabled(true);
		setDaisyEnabled(false);
		expect(isDaisyEnabled()).toBe(false);
	});
});

describe("DAISY_MAP", () => {
	it("maps ds-button to btn", () => {
		expect(DAISY_MAP["ds-button"]).toBe("btn");
	});

	it("maps ds-badge to badge", () => {
		expect(DAISY_MAP["ds-badge"]).toBe("badge");
	});

	it("maps ds-input to input", () => {
		expect(DAISY_MAP["ds-input"]).toBe("input");
	});

	it("has no entry for unmapped classes", () => {
		expect(DAISY_MAP["ds-separator"]).toBeUndefined();
		expect(DAISY_MAP["ds-tooltip-content"]).toBeUndefined();
	});
});
