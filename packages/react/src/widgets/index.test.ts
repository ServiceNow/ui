import { afterEach, describe, expect, it } from "vitest";
import { clearWidgets, dispatchWidget } from "../registry";
import { registerDefaultWidgets } from "./index";

afterEach(() => {
	clearWidgets();
});

describe("registerDefaultWidgets", () => {
	it("registers widgets so string fields are dispatched", () => {
		registerDefaultWidgets();
		const w = dispatchWidget({ type: "string" });
		expect(w).toBeDefined();
		expect(typeof w).toBe("function");
	});

	it("registers widgets so boolean fields are dispatched", () => {
		registerDefaultWidgets();
		const w = dispatchWidget({ type: "boolean" });
		expect(w).toBeDefined();
	});

	it("registers widgets so number fields are dispatched", () => {
		registerDefaultWidgets();
		const w = dispatchWidget({ type: "number" });
		expect(w).toBeDefined();
	});

	it("registers widgets so email-format fields are dispatched", () => {
		registerDefaultWidgets();
		const w = dispatchWidget({ type: "string", format: "email" });
		expect(w).toBeDefined();
	});

	it("registers widgets so url-format fields are dispatched", () => {
		registerDefaultWidgets();
		const w = dispatchWidget({ type: "string", format: "uri" });
		expect(w).toBeDefined();
	});

	it("registers a fallback widget for unknown schemas", () => {
		registerDefaultWidgets();
		expect(() => dispatchWidget({ type: "object" })).not.toThrow();
	});

	it("is safe to call more than once (idempotent aside from duplicate registration)", () => {
		registerDefaultWidgets();
		expect(() => registerDefaultWidgets()).not.toThrow();
	});
});
