import { afterEach, describe, expect, it } from "vitest";
import { cx } from "./cx";
import { setDaisyEnabled } from "./daisy";

afterEach(() => {
	setDaisyEnabled(false);
});

describe("cx", () => {
	describe("basic string joining", () => {
		it("joins multiple string arguments", () => {
			expect(cx("foo", "bar")).toBe("foo bar");
		});

		it("returns a single string unchanged", () => {
			expect(cx("foo")).toBe("foo");
		});

		it("returns empty string with no arguments", () => {
			expect(cx()).toBe("");
		});

		it("splits multi-class strings into tokens", () => {
			expect(cx("foo bar", "baz")).toBe("foo bar baz");
		});
	});

	describe("falsy filtering", () => {
		it("ignores false values", () => {
			expect(cx("a", false, "b")).toBe("a b");
		});

		it("ignores null values", () => {
			expect(cx("a", null, "b")).toBe("a b");
		});

		it("ignores undefined values", () => {
			expect(cx("a", undefined, "b")).toBe("a b");
		});

		it("ignores 0 (falsy number)", () => {
			expect(cx("a", 0, "b")).toBe("a b");
		});

		it("includes truthy numbers", () => {
			expect(cx("a", 42)).toBe("a 42");
		});
	});

	describe("array recursion", () => {
		it("flattens a nested array of class values", () => {
			expect(cx(["foo", "bar"])).toBe("foo bar");
		});

		it("flattens deeply nested arrays", () => {
			expect(cx([["deep", "nested"], "flat"])).toBe("deep nested flat");
		});

		it("filters falsy values inside arrays", () => {
			expect(cx(["a", false, null, "b"])).toBe("a b");
		});

		it("handles mixed flat and array arguments", () => {
			expect(cx("base", ["variant", false], "extra")).toBe(
				"base variant extra",
			);
		});
	});

	describe("DaisyUI mode", () => {
		it("appends mapped DaisyUI class alongside the ds-* class when enabled", () => {
			setDaisyEnabled(true);
			const result = cx("ds-button");
			expect(result).toContain("ds-button");
			expect(result).toContain("btn");
		});

		it("maps multiple ds-* classes in one call", () => {
			setDaisyEnabled(true);
			const result = cx("ds-button", "ds-button--primary");
			expect(result).toContain("btn");
			expect(result).toContain("btn-primary");
		});

		it("does not add a mapping for unmapped ds-* classes", () => {
			setDaisyEnabled(true);
			const result = cx("ds-separator");
			expect(result).toBe("ds-separator");
		});

		it("does not append DaisyUI classes when disabled", () => {
			const result = cx("ds-button");
			expect(result).toBe("ds-button");
			expect(result).not.toContain("btn");
		});

		it("preserves non-ds classes alongside mapped ones", () => {
			setDaisyEnabled(true);
			const result = cx("my-class", "ds-input");
			expect(result).toContain("my-class");
			expect(result).toContain("ds-input");
			expect(result).toContain("input");
		});
	});
});
