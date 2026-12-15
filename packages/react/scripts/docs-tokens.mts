#!/usr/bin/env tsx
/**
 * Renders the token tables in `docs/generated/tokens.generated.md` from
 * `src/tokens.css`, so the Styling page lists every `--ds-*` name with its
 * light and dark value and can't drift from the stylesheet.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const css = readFileSync("./src/tokens.css", "utf8");

type Token = { name: string; value: string; section: string };

/** The declarations of the first top-level block whose selector is `selector`. */
function block(selector: string): Token[] {
	const start = css.indexOf(`${selector} {`);
	if (start < 0) throw new Error(`tokens.css has no "${selector}" block`);
	let depth = 0;
	let end = start;
	for (let i = css.indexOf("{", start); i < css.length; i++) {
		if (css[i] === "{") depth++;
		if (css[i] === "}" && --depth === 0) {
			end = i;
			break;
		}
	}
	const body = css.slice(css.indexOf("{", start) + 1, end);
	const tokens: Token[] = [];
	let section = "";
	// A section heading is a `/* ===== Name ===== */` comment.
	const pattern =
		/\/\*\s*=+\s*([^=*]+?)\s*=+[\s\S]*?\*\/|\/\*[\s\S]*?\*\/|(--ds-[\w-]+)\s*:\s*([^;]+);/g;
	for (const match of body.matchAll(pattern)) {
		if (match[1]) section = match[1].trim();
		else if (match[2])
			tokens.push({
				name: match[2],
				value: match[3]
					.replace(/\/\*[\s\S]*?\*\//g, "")
					.replace(/\s+/g, " ")
					.trim(),
				section,
			});
	}
	return tokens;
}

const light = block(":root");
const dark = new Map(
	block('[data-theme="dark"]').map((t) => [t.name, t.value]),
);
const comfy = new Map(
	block('[data-density="comfy"]').map((t) => [t.name, t.value]),
);
const cozy = new Map(
	block('[data-density="cozy"]').map((t) => [t.name, t.value]),
);

const code = (value: string) => `\`${value.replace(/\|/g, "\\|")}\``;
const lines: string[] = [];
let section: string | undefined;
for (const token of light) {
	if (token.section !== section) {
		section = token.section;
		const spacing = token.name.startsWith("--ds-space-");
		lines.push(
			"",
			`### ${section}`,
			"",
			spacing
				? "| Token | Default | `comfy` | `cozy` |\n| --- | --- | --- | --- |"
				: "| Token | Light | Dark |\n| --- | --- | --- |",
		);
	}
	if (token.name.startsWith("--ds-space-")) {
		const c = comfy.get(token.name) ?? token.value;
		const z = cozy.get(token.name) ?? token.value;
		lines.push(
			`| ${code(token.name)} | ${code(token.value)} | ${code(c)} | ${code(z)} |`,
		);
	} else {
		const d = dark.get(token.name);
		lines.push(
			`| ${code(token.name)} | ${code(token.value)} | ${d === undefined ? "Same" : code(d)} |`,
		);
	}
}

mkdirSync("./docs/generated", { recursive: true });
writeFileSync(
	"./docs/generated/tokens.generated.md",
	`${lines.join("\n").trim()}\n`,
);
console.log(`✓ docs/generated/tokens.generated.md (${light.length} tokens)`);
