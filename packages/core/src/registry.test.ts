import { describe, expect, it } from "vitest";
import {
	matchFormat,
	matchKeyword,
	matchType,
	matchUiWidget,
	WidgetRegistry,
} from "./registry";

describe("WidgetRegistry", () => {
	it("throws when no widget matches and no fallback is set", () => {
		const reg = new WidgetRegistry<string>();
		expect(() => reg.dispatch({ type: "string" })).toThrow("[ui-components]");
	});
	it("returns the fallback when nothing matches", () => {
		const reg = new WidgetRegistry<string>();
		reg.setFallback("fallback");
		expect(reg.dispatch({ type: "string" })).toBe("fallback");
	});
	it("returns the highest-rank match", () => {
		const reg = new WidgetRegistry<string>();
		reg.register({ tester: () => 5, widget: "low" });
		reg.register({ tester: () => 10, widget: "high" });
		expect(reg.dispatch({ type: "string" })).toBe("high");
	});
	it("ignores testers that return false or 0", () => {
		const reg = new WidgetRegistry<string>();
		reg.register({ tester: () => false, widget: "ignored" });
		reg.register({ tester: () => 0, widget: "also-ignored" });
		reg.setFallback("fallback");
		expect(reg.dispatch({ type: "string" })).toBe("fallback");
	});
	it("first registration wins when two testers return the same rank", () => {
		const reg = new WidgetRegistry<string>();
		reg.register({ tester: () => 5, widget: "first" });
		reg.register({ tester: () => 5, widget: "second" });
		// rank > best.rank is false when equal, so first registered wins
		expect(reg.dispatch({ type: "string" })).toBe("first");
	});
	it("a higher-rank re-registration overrides an earlier lower-rank one", () => {
		const reg = new WidgetRegistry<string>();
		reg.register({ tester: matchType("string"), widget: "default-string" });
		reg.register({ tester: () => 100, widget: "custom-override" });
		expect(reg.dispatch({ type: "string" })).toBe("custom-override");
	});
	it("clear() removes all entries and the fallback", () => {
		const reg = new WidgetRegistry<string>();
		reg.register({ tester: () => 5, widget: "w" });
		reg.setFallback("f");
		reg.clear();
		expect(() => reg.dispatch({ type: "string" })).toThrow();
	});
});

describe("matchType", () => {
	it("returns 5 when schema.type matches", () => {
		expect(matchType("string")({ type: "string" })).toBe(5);
	});
	it("returns false when type does not match", () => {
		expect(matchType("boolean")({ type: "string" })).toBe(false);
	});
	it("returns false when schema has no type", () => {
		expect(matchType("string")({})).toBe(false);
	});
});

describe("matchFormat", () => {
	it("returns 10 when format matches", () => {
		expect(matchFormat("email")({ format: "email" })).toBe(10);
	});
	it("returns false when format does not match", () => {
		expect(matchFormat("date")({ format: "email" })).toBe(false);
	});
	it("returns false when format is absent", () => {
		expect(matchFormat("email")({})).toBe(false);
	});
});

describe("matchUiWidget", () => {
	it("returns 20 when ui:widget matches", () => {
		expect(matchUiWidget("textarea")({}, { "ui:widget": "textarea" })).toBe(20);
	});
	it("returns false when ui:widget does not match", () => {
		expect(matchUiWidget("radio")({}, { "ui:widget": "textarea" })).toBe(false);
	});
	it("returns false when ui is absent", () => {
		expect(matchUiWidget("textarea")({})).toBe(false);
	});
});

describe("matchKeyword", () => {
	it("returns 50 when the keyword is present", () => {
		expect(
			matchKeyword("x-snc-reference")({
				"x-snc-reference": {},
			} as any),
		).toBe(50);
	});
	it("returns false when the keyword is absent", () => {
		expect(matchKeyword("x-snc-reference")({ type: "string" })).toBe(false);
	});
});

describe("resolution precedence (keyword > ui:widget > format > type)", () => {
	it("keyword (50) beats format (10) and type (5)", () => {
		const reg = new WidgetRegistry<string>();
		reg.register({ tester: matchType("string"), widget: "string-widget" });
		reg.register({ tester: matchFormat("email"), widget: "email-widget" });
		reg.register({
			tester: matchKeyword("x-snc-reference"),
			widget: "reference-widget",
		});

		expect(reg.dispatch({ type: "string" as const, format: "email" })).toBe(
			"email-widget",
		);
		expect(
			reg.dispatch({
				type: "string" as const,
				"x-snc-reference": {},
			} as any),
		).toBe("reference-widget");
		expect(reg.dispatch({ type: "string" as const })).toBe("string-widget");
	});
	it("ui:widget (20) beats format (10)", () => {
		const reg = new WidgetRegistry<string>();
		reg.register({ tester: matchFormat("date"), widget: "date-widget" });
		reg.register({
			tester: matchUiWidget("textarea"),
			widget: "textarea-widget",
		});
		expect(reg.dispatch({ format: "date" }, { "ui:widget": "textarea" })).toBe(
			"textarea-widget",
		);
	});
});
