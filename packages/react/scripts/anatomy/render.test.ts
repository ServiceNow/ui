import { describe, expect, it } from "vitest";
import { type Anatomy, defineAnatomy } from "../../docs/anatomy/types.ts";
import { renderMarkdown } from "./render-markdown.mts";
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
		expect(lines[1]).toMatch(/<Panel>\s+size$/);
		expect(lines[2]).toMatch(/<Title \/>\s+names Panel \(aria-labelledby\)$/);
	});

	it("renders the parts table", () => {
		const markdown = renderMarkdown(fixture());
		expect(markdown).toContain("| Part | Renders | Class | Props | Notes |");
		const row = markdown
			.split("\n")
			.find((line) => line.startsWith("| `Panel`"));
		expect(row).toContain("`<div>`");
		expect(row).toContain("`x-panel`");
	});

	it("puts flags and references in the table notes", () => {
		const a = fixture();
		a.parts[2] = { ...a.parts[2], required: true };
		const row = renderMarkdown(a)
			.split("\n")
			.find((line) => line.startsWith("| `Title`"));
		expect(row).toMatch(
			/\| Required\. Names the panel\. Names `Panel` \(`aria-labelledby`\)\. \|$/,
		);
	});

	it("marks built-in parts", () => {
		const a = fixture();
		a.parts.push({
			name: "close button",
			kind: "built-in",
			parent: "Panel",
			element: "button",
			note: "Corner close button.",
		});
		const lines = treeLines(renderMarkdown(a));
		expect(lines.join("\n")).toContain("    close button (rendered for you)");
		expect(lines.join("\n")).not.toContain("<close button");
	});
	it("lists built-in parts in declared order, each with its annotation", () => {
		const a = fixture();
		a.parts.push(
			{
				name: "close button",
				kind: "built-in",
				parent: "Panel",
				element: "button",
				props: ["onClose"],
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
		const lines = treeLines(renderMarkdown(a));
		const order = lines.map((l) => l.trim().split(/\s{2,}/)[0]);
		expect(order).toEqual([
			"<Root>",
			"<Panel>",
			"<Title />",
			"close button (rendered for you)",
			"<Footer />",
		]);
		expect(lines[3]).toMatch(/close button \(rendered for you\)\s+onClose$/);
		expect(lines.join("\n")).not.toContain("rendered for you:");
	});

	it("includes regions but not built-in parts in the alt text", () => {
		const a = fixture();
		a.parts.push(
			{ name: "close button", kind: "built-in", parent: "Panel", note: "x" },
			{ name: "body", kind: "region", parent: "Panel", note: "x" },
		);
		expect(renderMarkdown(a).split("\n")[0]).toBe(
			"![Fixture anatomy: Root, Panel, Title, body](./anatomy/Fixture.svg)",
		);
	});

	it("nests children under a built-in part that has them", () => {
		const a = fixture();
		a.parts.push(
			{
				name: "section",
				kind: "region",
				parent: "Panel",
				element: "fieldset",
				note: "A section.",
			},
			{
				name: "Field",
				kind: "companion",
				entry: "@servicenow/ui-react/Field",
				parent: "section",
				note: "A field.",
			},
		);
		const tree = treeLines(renderMarkdown(a)).join("\n");
		expect(tree).toContain("    section (rendered for you)");
		expect(tree).toContain("      <Field />");
		expect(tree).not.toContain("<section");
	});

	it("names a companion's entry point in the table", () => {
		const a = fixture();
		a.parts.push({
			name: "Field",
			kind: "companion",
			entry: "@servicenow/ui-react/Field",
			parent: "Panel",
			note: "A field.",
		});
		const row = renderMarkdown(a)
			.split("\n")
			.find((line) => line.startsWith("| `Field`"));
		expect(row).toContain("From `@servicenow/ui-react/Field`. A field.");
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
			'<title id="nui-anatomy-Fixture-title">Fixture anatomy: Root, Panel, Title</title>',
		);
		expect(svg).toContain('aria-labelledby="nui-anatomy-Fixture-title"');
		expect(svg).toContain('class="nui-anatomy"');
	});

	it("frames the diagram like a site card", () => {
		expect(renderSvg(fixture())).toContain(
			".nui-anatomy .t-tile { fill: var(--a-tile); stroke: var(--a-line); stroke-width: 2 }",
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
			className: "x-indicator",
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
