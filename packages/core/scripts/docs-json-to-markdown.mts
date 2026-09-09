#!/usr/bin/env tsx
/**
 * Turn the per-module TypeDoc JSON in `docs/typedoc/` into the markdown
 * fragments the pages in `docs/` pull in via markdown-autodocs:
 *
 *   docs/generated/<Module>.functions.generated.md   — one entry per exported function
 *   docs/generated/<Module>.types.generated.md       — the module's exported types
 *
 * Unlike `packages/react`, core has no components/Props convention — its
 * surface is plain functions, interfaces, type aliases and the occasional
 * class. Function *signatures* are generated here (name, params, return
 * type) rather than hand-typed into the page, which is the exact gap the
 * PR #100 review flagged: a hand-transcribed signature silently drops
 * defaults, nullability and union members as source changes.
 *
 * The generic type-formatting/markdown-emitting helpers live in the shared
 * `scripts/docs-markdown-lib.mts` and are reused as-is; this file only adds
 * the functions-table renderer core needs that react doesn't.
 */

import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";
import {
	defaultOf,
	formatType,
	isFunctionNode,
	type Node,
	renderTypesSection,
	summaryOf,
} from "../../../scripts/docs-markdown-lib.mts";

const TYPEDOC_DIR = "./docs/typedoc";
const OUTPUT_DIR = "./docs/generated";

/* ─────────────────────────── markdown emitters ────────────────────────── */

/**
 * A parameter's default, from its actual source default expression
 * (`options: X = {}`) rather than a hand-written `@default` tag — there is
 * no tag to drift from source in the first place.
 */
function paramDefaultOf(param: Node): string {
	if (param.defaultValue !== undefined) {
		const raw = param.defaultValue.replace(/\s+/g, " ").trim();
		return raw ? `\`${raw.replace(/\|/g, "\\|")}\`` : "-";
	}
	return defaultOf(param);
}

function paramsTable(params: Node[]): string {
	if (params.length === 0) return "";
	let md =
		"| Param | Type | Required | Default | Description |\n| --- | --- | --- | --- | --- |\n";
	for (const p of params) {
		// A parameter with a default value is callable without it, exactly like
		// one marked `?:` — reflect that even though TypeDoc's `isOptional` flag
		// only tracks the `?:` syntax, not the presence of a default.
		const required =
			p.flags?.isOptional || p.defaultValue !== undefined ? "No" : "Yes";
		md += `| \`${p.name}\` | \`${formatType(p.type)}\` | ${required} | ${paramDefaultOf(p)} | ${summaryOf(p)} |\n`;
	}
	return md;
}

/** One function's signature, summary and parameter table. */
function renderFunction(fn: Node): string {
	const sig = fn.signatures?.[0];
	if (!sig) return "";

	const params = sig.parameters ?? [];
	const paramList = params
		.map((p) => {
			const optional =
				p.flags?.isOptional || p.defaultValue !== undefined ? "?" : "";
			return `${p.name}${optional}: ${formatType(p.type)}`;
		})
		.join(", ");
	const returnType = formatType(sig.type);
	const summary = summaryOf(sig) || summaryOf(fn);

	const blocks = [`### \`${fn.name}\``];
	if (summary) blocks.push(summary);
	blocks.push(
		`\`\`\`ts\nfunction ${fn.name}(${paramList}): ${returnType};\n\`\`\``,
	);
	const table = paramsTable(params);
	if (table) blocks.push(table);

	return blocks.join("\n\n");
}

/** Functions fragment for one module: one subsection per exported function. */
function renderFunctions(module: Node, moduleName: string): string {
	const fns = (module.children ?? []).filter(isFunctionNode);
	if (fns.length === 0) {
		return `_\`${moduleName}\` exports no functions._\n`;
	}
	return fns.map(renderFunction).join("\n\n");
}

/** Types fragment for one module — everything that isn't a function. */
function renderTypes(module: Node, moduleName: string): string {
	return renderTypesSection(module, moduleName, isFunctionNode);
}

/* ─────────────────────────────── main ─────────────────────────────── */

mkdirSync(OUTPUT_DIR, { recursive: true });

if (!existsSync(TYPEDOC_DIR)) {
	console.error(
		`✗ ${TYPEDOC_DIR} does not exist — run \`pnpm run docs:typedoc\` first`,
	);
	process.exit(1);
}

const files = readdirSync(TYPEDOC_DIR)
	.filter((f) => f.endsWith(".json") && f !== "documentation.json")
	.sort();

console.log(`Converting ${files.length} TypeDoc modules to markdown...\n`);

let failed = 0;

for (const file of files) {
	const moduleName = basename(file, ".json");
	try {
		const doc = JSON.parse(readFileSync(join(TYPEDOC_DIR, file), "utf-8"));
		// Category-split JSON (see docs-typedoc-split.mts) already has the
		// category's symbols directly on `children` — no wrapper module level
		// the way a per-file split would have.
		const module: Node = doc;

		writeFileSync(
			join(OUTPUT_DIR, `${moduleName}.functions.generated.md`),
			renderFunctions(module, moduleName),
			"utf-8",
		);
		writeFileSync(
			join(OUTPUT_DIR, `${moduleName}.types.generated.md`),
			renderTypes(module, moduleName),
			"utf-8",
		);
		console.log(`  ✓ ${moduleName}`);
	} catch (error) {
		failed++;
		console.error(`  ✗ ${moduleName}: ${(error as Error).message}`);
	}
}

console.log(`\n${files.length - failed} succeeded, ${failed} failed`);
if (failed > 0) process.exit(1);
