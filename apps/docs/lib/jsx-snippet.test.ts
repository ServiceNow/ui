import { describe, expect, it } from "vitest";
import { jsxStringAttr, jsxText } from "./jsx-snippet";

describe("jsxStringAttr", () => {
	it.each([
		["Search", 'aria-label="Search"'],
		["", 'aria-label=""'],
		["a<b>", 'aria-label="a<b>"'],
		['Say "Hi"', 'aria-label={"Say \\"Hi\\""}'],
		["Fish &amp; chips", 'aria-label={"Fish &amp; chips"}'],
		["{x}", 'aria-label={"{x}"}'],
		["two\nlines", 'aria-label={"two\\nlines"}'],
		["a\tb", 'aria-label={"a\\tb"}'],
	])("writes %j as %s", (value, expected) => {
		expect(jsxStringAttr("aria-label", value)).toBe(expected);
	});
});

describe("jsxText", () => {
	it.each([
		["Save", "Save"],
		["Save changes", "Save changes"],
		['Say "Hi"', 'Say "Hi"'],
		["a < b", '{"a < b"}'],
		["{x}", '{"{x}"}'],
		["Fish &amp; chips", '{"Fish &amp; chips"}'],
		["two\nlines", '{"two\\nlines"}'],
		["Save\tchanges", '{"Save\\tchanges"}'],
		[" padded", '{" padded"}'],
		["padded ", '{"padded "}'],
	])("writes %j as %s", (text, expected) => {
		expect(jsxText(text)).toBe(expected);
	});
});
