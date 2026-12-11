import { describe, expect, it } from "vitest";
import { type Anatomy, defineAnatomy } from "../../docs/anatomy/types.ts";
import { partSummary, renderMarkdown } from "./render-markdown.mts";
import { renderSvg } from "./render-svg.mts";

function fixture(overrides: Partial<Anatomy> = {}): Anatomy {
	return defineAnatomy({
		component: "Fixture",
		entry: "@servicenow/ui-react/Fixture",
		size: { w: 600, h: 300 },
		shapes: [{ box: { x: 200, y: 40, w: 200, h: 200 }, kind: "panel" }],
		parts: [
			{ name: "Root", kind: "export", note: "Root. Renders no element." },
			{
				name: "Panel",
				kind: "export",
				parent: "Root",
				element: "div",
				className: "x-panel",
				props: ["size"],
				note: "The panel.",
				box: { x: 200, y: 40, w: 200, h: 200 },
				label: "right",
			},
			{
				name: "Title",
				kind: "export",
				parent: "Panel",
				element: "h2",
				note: "Names the panel.",
				box: { x: 220, y: 60, w: 100, h: 20 },
				label: "left",
			},
		],
		references: [
			{
				part: "Panel",
				attribute: "aria-labelledby",
				target: "Title",
				phrase: "names",
			},
		],
		...overrides,
	});
}

function treeLines(markdown: string): string[] {
	const match = markdown.match(/```text\n([\s\S]*?)\n```/);
	expect(match).not.toBeNull();
	return (match as RegExpMatchArray)[1].split("\n");
}

describe("renderMarkdown", () => {
	it("renders the image with descriptive alt", () => {
		const first = renderMarkdown(fixture()).split("\n")[0];
		expect(first).toBe(
			"![Fixture anatomy: Root, Panel, Title](./anatomy/Fixture.svg)",
		);
	});

	it("renders the part tree", () => {
		const lines = treeLines(renderMarkdown(fixture()));
		expect(lines.map((line) => line.replace(/(\S)\s{2,}.*$/, "$1"))).toEqual([
			"<Root>",
			"  <Panel>",
			"    <Title />",
		]);
		expect(lines[1]).toBe("  <Panel>");
		expect(lines[2]).toMatch(/<Title \/>\s+names Panel \(aria-labelledby\)$/);
	});

	it("renders no table and leaves props to the Props section", () => {
		const markdown = renderMarkdown(fixture());
		expect(markdown).not.toContain("| Part |");
		expect(markdown).not.toContain("size");
	});

	it("sums up a part with its element, class, flags, note and references", () => {
		const a = fixture();
		a.parts[1] = { ...a.parts[1], required: true };
		expect(partSummary(a, a.parts[1])).toBe(
			"Renders `<div>` with the class `x-panel`. Required. The panel.",
		);
		expect(partSummary(a, a.parts[2])).toBe(
			"Renders `<h2>`. Names the panel. Names `Panel` (`aria-labelledby`).",
		);
		expect(partSummary(a, a.parts[0])).toBe("Root. Renders no element.");
	});

	it("shows a built-in part as its element and class, marked as rendered for you", () => {
		const a = fixture();
		a.parts.push({
			name: "close button",
			kind: "built-in",
			parent: "Panel",
			element: "button",
			className: "x-close",
			note: "Corner close button.",
		});
		const lines = treeLines(renderMarkdown(a));
		expect(lines[3]).toMatch(
			/^ {4}<button class="x-close" \/>\s+rendered for you$/,
		);
		expect(lines.join("\n")).not.toContain("close button");
	});

	it("shows a built-in part by its component when one renders it", () => {
		const a = fixture();
		a.parts.push({
			name: "messages",
			kind: "region",
			parent: "Panel",
			component: "Messages",
			element: "div",
			className: "x-messages",
			note: "Messages.",
		});
		const lines = treeLines(renderMarkdown(a));
		expect(lines[3]).toMatch(/^ {4}<Messages \/>\s+rendered for you$/);
	});

	it("keeps built-in parts in declared order", () => {
		const a = fixture();
		a.parts.push(
			{
				name: "close button",
				kind: "built-in",
				parent: "Panel",
				element: "button",
				note: "Corner close button.",
			},
			{
				name: "Footer",
				kind: "export",
				parent: "Panel",
				element: "div",
				note: "Footer.",
			},
		);
		const order = treeLines(renderMarkdown(a)).map(
			(l) => l.trim().split(/\s{2,}/)[0],
		);
		expect(order).toEqual([
			"<Root>",
			"<Panel>",
			"<Title />",
			"<button />",
			"<Footer />",
		]);
	});

	it("names a built-in part by its class in references", () => {
		const a = fixture();
		a.parts.push({
			name: "errors",
			kind: "region",
			parent: "Panel",
			element: "div",
			role: "alert",
			className: "x-errors",
			note: "Errors.",
		});
		a.references.push({
			part: "errors",
			attribute: "aria-describedby",
			target: "Title",
			phrase: "describes",
		});
		const lines = treeLines(renderMarkdown(a));
		expect(lines[2]).toMatch(/describes x-errors \(aria-describedby\)$/);
		expect(lines[3]).toMatch(/^ {4}<div role="alert" class="x-errors" \/>/);
	});

	it("includes regions but not built-in parts in the alt text", () => {
		const a = fixture();
		a.parts.push(
			{ name: "close button", kind: "built-in", parent: "Panel", note: "x" },
			{
				name: "body",
				kind: "region",
				parent: "Panel",
				className: "x-body",
				note: "x",
			},
		);
		expect(renderMarkdown(a).split("\n")[0]).toBe(
			"![Fixture anatomy: Root, Panel, Title, x-body](./anatomy/Fixture.svg)",
		);
	});

	it("marks only the outermost of nested built-in parts", () => {
		const a = fixture();
		a.parts.push(
			{
				name: "section",
				kind: "region",
				parent: "Panel",
				element: "fieldset",
				className: "x-section",
				note: "A section.",
			},
			{
				name: "row",
				kind: "region",
				parent: "section",
				element: "div",
				className: "x-row",
				note: "A row.",
			},
			{
				name: "Field",
				kind: "companion",
				entry: "@servicenow/ui-react/Field",
				parent: "row",
				note: "A field.",
			},
		);
		const tree = treeLines(renderMarkdown(a));
		expect(tree[3]).toMatch(
			/^ {4}<fieldset class="x-section">\s+rendered for you$/,
		);
		expect(tree[4]).toBe('      <div class="x-row">');
		expect(tree[5]).toBe("        <Field />");
	});

	it("ends with the tree", () => {
		const markdown = renderMarkdown(fixture());
		expect(markdown.trimEnd().endsWith("```")).toBe(true);
	});
});

describe("renderSvg", () => {
	it("is deterministic", () => {
		expect(renderSvg(fixture())).toBe(renderSvg(fixture()));
	});

	it("escapes text", () => {
		const a = fixture();
		a.parts[1] = { ...a.parts[1], props: ['a<&">'] };
		const svg = renderSvg(a);
		expect(svg).toContain("a&lt;&amp;&quot;&gt;");
		expect(svg).not.toContain('a<&">');
	});

	it("spaces labels that would overlap", () => {
		const a = fixture({
			parts: [
				{
					name: "A",
					kind: "export",
					note: "",
					box: { x: 200, y: 100, w: 50, h: 10 },
					label: "right",
				},
				{
					name: "B",
					kind: "export",
					note: "",
					box: { x: 200, y: 104, w: 50, h: 10 },
					label: "right",
				},
			],
			references: [],
		});
		const ys = [...renderSvg(a).matchAll(/data-label="(A|B)" y="(\d+)"/g)].map(
			(m) => Number(m[2]),
		);
		expect(ys).toHaveLength(2);
		expect(Math.abs(ys[1] - ys[0])).toBeGreaterThanOrEqual(44);
	});

	it("ends the leader at the anchor when given", () => {
		const a = fixture();
		a.parts[1] = { ...a.parts[1], anchor: { x: 400, y: 200 } };
		const svg = renderSvg(a);
		expect(svg).toContain('<circle cx="400" cy="200"');
		expect(svg).toMatch(/data-label="Panel" y="200"/);
	});

	it("throws when a side's labels don't fit", () => {
		const parts = Array.from({ length: 8 }, (_, i) => ({
			name: `P${i}`,
			kind: "export" as const,
			note: "",
			box: { x: 200, y: 100, w: 50, h: 10 },
			label: "right" as const,
		}));
		expect(() => renderSvg(fixture({ parts, references: [] }))).toThrow(
			/don't fit/,
		);
	});

	it("takes every colour from a theme variable", () => {
		const svg = renderSvg(fixture());
		expect(svg).not.toMatch(/(fill|stroke)="#/);
		expect(svg).toContain("--a-tile: var(--ds-bg-surface, #ffffff)");
	});

	it("switches the fallbacks to the dark tokens for a dark OS setting", () => {
		const dark = renderSvg(fixture()).split(
			"@media (prefers-color-scheme: dark)",
		)[1];
		expect(dark).toContain("--a-tile: var(--ds-bg-surface, #1a1917)");
		expect(dark).toContain("var(--ds-text-primary, #e8e7e5)");
	});

	it("titles the SVG with the alt text and a per-component id", () => {
		const svg = renderSvg(fixture());
		expect(svg).toContain(
			'<title id="ds-docs-anatomy-Fixture-title">Fixture anatomy: Root, Panel, Title</title>',
		);
		expect(svg).toContain('aria-labelledby="ds-docs-anatomy-Fixture-title"');
		expect(svg).toContain('class="ds-docs-anatomy"');
	});

	it("frames the diagram like a site card", () => {
		expect(renderSvg(fixture())).toContain(
			".ds-docs-anatomy .t-tile { fill: var(--a-tile); stroke: var(--a-line); stroke-width: 2 }",
		);
	});
	it("draws a chevron facing the given way", () => {
		const svg = renderSvg(
			fixture({
				shapes: [
					{ kind: "chevron", box: { x: 100, y: 100, w: 20, h: 20 } },
					{
						kind: "chevron",
						facing: "right",
						box: { x: 200, y: 100, w: 20, h: 20 },
					},
				],
			}),
		);
		expect(svg).toContain(
			'<path d="M106 107L110 113L114 107" class="t-icon"/>',
		);
		expect(svg).toContain(
			'<path d="M207 106L213 110L207 114" class="t-icon"/>',
		);
	});

	it("sizes a right chevron from the box's height and width", () => {
		const svg = renderSvg(
			fixture({
				shapes: [
					{
						kind: "chevron",
						facing: "right",
						box: { x: 100, y: 100, w: 40, h: 20 },
					},
					{ kind: "chevron", box: { x: 200, y: 100, w: 40, h: 20 } },
				],
			}),
		);
		expect(svg).toContain(
			'<path d="M114 106L126 110L114 114" class="t-icon"/>',
		);
		expect(svg).toContain(
			'<path d="M212 107L220 113L228 107" class="t-icon"/>',
		);
	});

	it("draws a right-facing arrow with its base on the left edge", () => {
		const svg = renderSvg(
			fixture({
				shapes: [
					{
						kind: "arrow",
						facing: "right",
						box: { x: 100, y: 100, w: 10, h: 20 },
					},
				],
			}),
		);
		expect(svg).toContain(
			'<path d="M100 100L110 110L100 120Z" class="t-panel"/>',
		);
	});

	it("draws a popover arrow as a triangle on the panel's edge", () => {
		const svg = renderSvg(
			fixture({
				shapes: [
					{
						kind: "arrow",
						facing: "up",
						box: { x: 100, y: 100, w: 20, h: 10 },
					},
					{
						kind: "arrow",
						tone: "strong",
						box: { x: 200, y: 100, w: 20, h: 10 },
					},
				],
			}),
		);
		expect(svg).toContain(
			'<path d="M100 110L110 100L120 110Z" class="t-panel"/>',
		);
		expect(svg).toContain(
			'<path d="M200 100L210 110L220 100Z" class="t-button-strong"/>',
		);
	});

	it("starts a left leader close to the end of a short italic label", () => {
		const a = fixture();
		a.parts.push({
			name: "indicator",
			kind: "built-in",
			parent: "Panel",
			note: "Check mark.",
			box: { x: 220, y: 200, w: 10, h: 10 },
			label: "left",
		});
		const group = renderSvg(a)
			.split("<g>")
			.find((g) => g.includes('data-label="indicator"')) as string;
		const start = Number(group.match(/points="(\d+),/)?.[1]);
		expect(start).toBeLessThan(24 + 150);
	});
});
