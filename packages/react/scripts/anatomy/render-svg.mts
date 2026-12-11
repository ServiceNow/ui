import type {
	Anatomy,
	AnatomyPart,
	Box,
	Shape,
} from "../../docs/anatomy/types.ts";
import { altText, displayName, renderedForYou } from "./render-markdown.mts";

/**
 * Each colour is a library token with its light and dark value as fallbacks.
 * Inlined on a page, the page's own tokens win. As an `<img>`, the fallbacks
 * follow the OS colour scheme.
 */
const THEME = {
	tile: ["--ds-bg-surface", "#ffffff", "#1a1917"],
	page: ["--ds-bg-page", "#edece9", "#0d0d0c"],
	panel: ["--ds-bg-surface-raised", "#ffffff", "#1f1f1d"],
	line: ["--ds-border-subtle", "#e3e2df", "#282725"],
	edge: ["--ds-color-neutral-5", "#c2c1be", "#3e3e3b"],
	strong: ["--ds-color-neutral-6", "#8a8986", "#696866"],
	icon: ["--ds-text-tertiary", "#656462", "#8e8d8b"],
	accent: ["--ds-color-accent-7", "#00283c", "#012b40"],
	overlay: ["--ds-bg-overlay", "rgb(0 0 0 / 50%)", "rgb(0 0 0 / 70%)"],
	text: ["--ds-text-primary", "#000000", "#e8e7e5"],
	props: ["--ds-text-secondary", "#4d4c4a", "#acaba9"],
	leader: ["--ds-color-accent-5", "#738a9a", "#516e80"],
} as const;

const RULES = `
.t-tile { fill: var(--a-tile); stroke: var(--a-line); stroke-width: 2 }
.t-page { fill: var(--a-page); stroke: var(--a-line) }
.t-overlay { fill: var(--a-overlay); fill-opacity: 0.3; stroke: var(--a-leader) }
.t-panel { fill: var(--a-panel); stroke: var(--a-edge); stroke-width: 1.5 }
.t-button { fill: var(--a-panel); stroke: var(--a-edge); stroke-width: 1.5 }
.t-button-strong { fill: var(--a-accent); stroke: var(--a-edge) }
.t-bar { fill: var(--a-edge) }
.t-bar-strong { fill: var(--a-strong) }
.t-icon { fill: none; stroke: var(--a-icon); stroke-width: 2; stroke-linecap: round }
.t-outline { fill: none; stroke: var(--a-leader); stroke-width: 1.5 }
.t-dot { fill: var(--a-leader) }
.t-name { fill: var(--a-text) }
.t-props { fill: var(--a-props) }
.t-dashed { stroke-dasharray: 6 4 }`;

function themeStyle(): string {
	const vars = (scheme: 1 | 2) =>
		Object.entries(THEME)
			.map(
				([role, value]) => `--a-${role}: var(${value[0]}, ${value[scheme]});`,
			)
			.join(" ");
	const scope = (rules: string) =>
		rules.replaceAll(/^\.t-/gm, ".ds-docs-anatomy .t-");
	return [
		"<style>",
		`.ds-docs-anatomy { ${vars(1)} max-width: 100%; height: auto }`,
		`@media (prefers-color-scheme: dark) { .ds-docs-anatomy { ${vars(2)} } }`,
		scope(RULES).trim(),
		"</style>",
	].join("\n");
}

const FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const MARGIN = 24;
const LABEL_GAP = 44;

const escapeXml = (text: string) =>
	text
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");

const r = Math.round;

function rect(box: Box, attrs: string): string {
	return `<rect x="${r(box.x)}" y="${r(box.y)}" width="${r(box.w)}" height="${r(box.h)}" ${attrs}/>`;
}

function chevron({ x, y, w, h }: Box, facing: Shape["facing"]): string {
	const [cx, cy] = [x + w / 2, y + h / 2];
	const points =
		facing === "right"
			? [
					cx - w * 0.15,
					cy - h * 0.2,
					cx + w * 0.15,
					cy,
					cx - w * 0.15,
					cy + h * 0.2,
				]
			: facing === "up"
				? [
						cx - w * 0.2,
						cy + h * 0.15,
						cx,
						cy - h * 0.15,
						cx + w * 0.2,
						cy + h * 0.15,
					]
				: [
						cx - w * 0.2,
						cy - h * 0.15,
						cx,
						cy + h * 0.15,
						cx + w * 0.2,
						cy - h * 0.15,
					];
	const p = points.map(r);
	return `<path d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}" class="t-icon"/>`;
}

function arrow(
	{ x, y, w, h }: Box,
	facing: Shape["facing"],
	tone: Shape["tone"],
): string {
	const p = (
		facing === "right"
			? [x, y, x + w, y + h / 2, x, y + h]
			: facing === "up"
				? [x, y + h, x + w / 2, y, x + w, y + h]
				: [x, y, x + w / 2, y + h, x + w, y]
	).map(r);
	const fill = tone === "strong" ? "t-button-strong" : "t-panel";
	return `<path d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}Z" class="${fill}"/>`;
}

function renderShape({ box, kind, tone, dashed, facing }: Shape): string {
	const dash = dashed ? " t-dashed" : "";
	switch (kind) {
		case "page":
			return rect(box, 'rx="12" class="t-page"');
		case "overlay":
			return rect(box, `rx="12" class="t-overlay${dash}"`);
		case "panel":
			return rect(box, `rx="12" class="t-panel${dash}"`);
		case "frame":
			return rect(box, `rx="6" class="t-outline${dash}"`);
		case "bar":
			return rect(
				box,
				`rx="${r(box.h / 2)}" class="${tone === "strong" ? "t-bar-strong" : "t-bar"}"`,
			);
		case "button":
			return rect(
				box,
				`rx="6" class="${tone === "strong" ? "t-button-strong" : `t-button${dash}`}"`,
			);
		case "chevron":
			return chevron(box, facing);
		case "arrow":
			return arrow(box, facing, tone);
		case "icon": {
			const inset = box.w * 0.3;
			const [x1, y1, x2, y2] = [
				box.x + inset,
				box.y + inset,
				box.x + box.w - inset,
				box.y + box.h - inset,
			].map(r);
			const outline = dashed
				? rect(box, 'rx="6" class="t-outline t-dashed"')
				: "";
			return `${outline}<path d="M${x1} ${y1}L${x2} ${y2}M${x2} ${y1}L${x1} ${y2}" class="t-icon"/>`;
		}
	}
}

type Label = { part: AnatomyPart; box: Box; side: "left" | "right"; y: number };

/** Each side's labels start at their box's centre, then get pushed apart. */
export function placeLabels(anatomy: Anatomy): Label[] {
	const placed: Label[] = [];
	for (const side of ["left", "right"] as const) {
		const labels = anatomy.parts
			.filter((part) => part.box && part.label === side)
			.map((part) => {
				const box = part.box as Box;
				return { part, box, side, y: part.anchor?.y ?? box.y + box.h / 2 };
			})
			.sort((a, b) => a.y - b.y);
		for (let i = 1; i < labels.length; i++) {
			labels[i].y = Math.max(labels[i].y, labels[i - 1].y + LABEL_GAP);
		}
		const bottom = anatomy.size.h - MARGIN - 20;
		if ((labels.length - 1) * LABEL_GAP > bottom - MARGIN) {
			throw new Error(
				`${anatomy.component}: ${labels.length} ${side} labels don't fit in ${anatomy.size.h}px. Move some to the other side or make the diagram taller.`,
			);
		}
		for (let i = labels.length - 1; i >= 0; i--) {
			const limit =
				i === labels.length - 1 ? bottom : labels[i + 1].y - LABEL_GAP;
			labels[i].y = Math.min(labels[i].y, limit);
		}
		placed.push(...labels.map((label) => ({ ...label, y: r(label.y) })));
	}
	return placed;
}

/** Glyph widths of the label font (15px semibold system font), measured in Chrome. */
const NAME_WIDTHS = new Map(
	(
		[
			["ijlI ", 4],
			[".,", 5],
			["frt()", 6],
			["-", 7],
			["acksvxyzJ", 8],
			["bdeghnopquEFL", 9],
			["ABKPRSTVXYZ", 10],
			["CDGHNOQU", 11],
			["w", 12],
			["mM", 13],
			["W", 15],
		] as const
	).flatMap(([chars, width]) => [...chars].map((ch) => [ch, width])),
);

const nameWidth = (text: string) =>
	r([...text].reduce((sum, ch) => sum + (NAME_WIDTHS.get(ch) ?? 9), 0));
const propsWidth = (text: string) => r(text.length * 7.3);

function renderLabel(anatomy: Anatomy, { part, box, side, y }: Label): string {
	const builtIn = renderedForYou(part);
	const name = builtIn ? `${displayName(part)} (built-in)` : part.name;
	const props = part.props?.join(", ") ?? "";
	const width = Math.max(nameWidth(name), propsWidth(props));
	const x = side === "left" ? MARGIN : anatomy.size.w - MARGIN;
	const anchor = side === "left" ? "start" : "end";
	const cy = r(part.anchor?.y ?? box.y + box.h / 2);
	const start = side === "left" ? x + width + 10 : x - width - 10;
	const edge = r(part.anchor?.x ?? (side === "left" ? box.x : box.x + box.w));
	const elbow = side === "left" ? edge - 16 : edge + 16;
	const leader = `<polyline points="${start},${y} ${elbow},${y} ${edge},${cy}" class="t-outline"/><circle cx="${edge}" cy="${cy}" r="3.5" class="t-dot"/>`;
	const nameText = `<text data-label="${escapeXml(part.name)}" y="${y}" x="${x}" text-anchor="${anchor}" dominant-baseline="middle" font-family="${FONT}" font-size="15" font-weight="600" class="t-name"${builtIn ? ' font-style="italic"' : ""}>${escapeXml(name)}</text>`;
	const propsText = props
		? `<text y="${y + 19}" x="${x}" text-anchor="${anchor}" dominant-baseline="middle" font-family="${MONO}" font-size="12" class="t-props">${escapeXml(props)}</text>`
		: "";
	return `<g>${leader}${nameText}${propsText}</g>`;
}

export function renderSvg(anatomy: Anatomy): string {
	const { w, h } = anatomy.size;
	const labels = placeLabels(anatomy);
	const titleId = `ds-docs-anatomy-${anatomy.component}-title`;
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="ds-docs-anatomy" role="img" aria-labelledby="${titleId}">`,
		`<title id="${titleId}">${escapeXml(altText(anatomy))}</title>`,
		themeStyle(),
		rect({ x: 0, y: 0, w, h }, 'rx="16" class="t-tile"'),
		...anatomy.shapes.map(renderShape),
		...labels.map((label) => renderLabel(anatomy, label)),
		"</svg>",
		"",
	].join("\n");
}
