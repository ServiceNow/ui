import type { UIOptions } from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	clearWidgets,
	dispatchWidget,
	registerWidget,
	setFallbackWidget,
} from "./registry";

afterEach(() => {
	clearWidgets();
});

const stringWidget = vi.fn().mockReturnValue(null);
const numberWidget = vi.fn().mockReturnValue(null);
const fallback = vi.fn().mockReturnValue(null);

const stringTester = (schema: JSONSchema7) =>
	schema.type === "string" ? 5 : false;
const numberTester = (schema: JSONSchema7) =>
	schema.type === "number" ? 5 : false;

describe("registerWidget + dispatchWidget", () => {
	it("dispatches to a registered widget that matches the schema", () => {
		registerWidget({ tester: stringTester, widget: stringWidget });
		const w = dispatchWidget({ type: "string" });
		expect(w).toBe(stringWidget);
	});

	it("dispatches to the highest-ranked widget when multiple match", () => {
		const lowRankWidget = vi.fn().mockReturnValue(null);
		registerWidget({ tester: () => 1, widget: lowRankWidget });
		registerWidget({ tester: () => 10, widget: stringWidget });
		const w = dispatchWidget({ type: "string" });
		expect(w).toBe(stringWidget);
	});

	it("dispatches to the fallback when no tester matches", () => {
		setFallbackWidget(fallback);
		const w = dispatchWidget({ type: "string" });
		expect(w).toBe(fallback);
	});

	it("dispatches correctly between multiple distinct widgets", () => {
		registerWidget({ tester: stringTester, widget: stringWidget });
		registerWidget({ tester: numberTester, widget: numberWidget });
		expect(dispatchWidget({ type: "string" })).toBe(stringWidget);
		expect(dispatchWidget({ type: "number" })).toBe(numberWidget);
	});

	it("passes ui options to the tester", () => {
		const uiTester = vi.fn().mockReturnValue(20);
		const uiWidget = vi.fn().mockReturnValue(null);
		registerWidget({ tester: uiTester, widget: uiWidget });
		const ui: UIOptions = { "ui:widget": "textarea" };
		dispatchWidget({ type: "string" }, ui);
		expect(uiTester).toHaveBeenCalledWith(expect.any(Object), ui);
	});
});

describe("clearWidgets", () => {
	it("removes all registered widgets", () => {
		registerWidget({ tester: stringTester, widget: stringWidget });
		clearWidgets();
		// After clearing, re-register only the fallback to confirm
		// the stringWidget is gone (it no longer matches the tester).
		setFallbackWidget(fallback);
		expect(dispatchWidget({ type: "string" })).toBe(fallback);
	});

	it("clears the fallback widget too — dispatch throws with nothing registered", () => {
		setFallbackWidget(fallback);
		clearWidgets();
		expect(() => dispatchWidget({ type: "string" })).toThrow();
	});
});

describe("setFallbackWidget", () => {
	it("sets a widget returned when no tester matches", () => {
		setFallbackWidget(fallback);
		expect(dispatchWidget({ type: "object" })).toBe(fallback);
	});

	it("is overridden by a matching registered widget with higher rank", () => {
		setFallbackWidget(fallback);
		registerWidget({ tester: stringTester, widget: stringWidget });
		expect(dispatchWidget({ type: "string" })).toBe(stringWidget);
	});
});
