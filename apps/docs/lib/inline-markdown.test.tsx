import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderInlineMarkdown } from "./inline-markdown";

const html = (s: string) =>
	renderToStaticMarkup(<>{renderInlineMarkdown(s)}</>);

describe("renderInlineMarkdown", () => {
	it("leaves plain text alone", () => {
		expect(html("Just text.")).toBe("Just text.");
	});

	it("renders code, bold and italic", () => {
		const out = html("Omit to render only the `fallback`, **now** or *later*.");
		expect(out).toContain("<code");
		expect(out).toContain(">fallback</code>");
		expect(out).toContain("<strong>now</strong>");
		expect(out).toContain("<em>later</em>");
	});

	it("keeps markdown inside code as text and escapes HTML", () => {
		const out = html("`<label>` and `**x**` <b>");
		expect(out).toContain("&lt;label&gt;");
		expect(out).toContain("**x**");
		expect(out).toContain("&lt;b&gt;");
		expect(out).not.toContain("<strong>");
	});

	it("renders only http(s) links", () => {
		expect(html("[docs](https://example.com/a)")).toContain(
			'href="https://example.com/a"',
		);
		expect(html("[x](javascript:alert(1))")).not.toContain("<a");
	});
});
