#!/usr/bin/env tsx
/**
 * Run TypeDoc once over the whole package, then split the unified JSON into
 * one file per module so `docs-json-to-markdown.mts` can emit a props table
 * per component.
 *
 * Module names are flattened to their basename (`components/unstyled/Badge`
 * → `Badge.json`) because the docs pages are flat too.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const OUTPUT_DIR = "./docs/typedoc";
const UNIFIED_JSON = `${OUTPUT_DIR}/documentation.json`;

mkdirSync(OUTPUT_DIR, { recursive: true });

console.log("Generating TypeDoc documentation...");
try {
	execFileSync("typedoc", ["--options", "typedoc.json"], { stdio: "inherit" });
} catch {
	console.error("✗ typedoc failed");
	process.exit(1);
}

if (!existsSync(UNIFIED_JSON)) {
	console.error(`✗ typedoc produced no output at ${UNIFIED_JSON}`);
	process.exit(1);
}

console.log("\nSplitting documentation into per-module files...");
const unifiedDoc = JSON.parse(readFileSync(UNIFIED_JSON, "utf-8"));
const modules: Array<{ name?: string }> = Array.isArray(unifiedDoc.children)
	? unifiedDoc.children
	: [];

const written = new Map<string, string>();

for (const module of modules) {
	if (!module.name) continue;

	const name = basename(module.name);
	const previous = written.get(name);
	if (previous) {
		console.error(
			`✗ Module name collision: "${module.name}" and "${previous}" both map to ${name}.json`,
		);
		process.exit(1);
	}
	written.set(name, module.name);

	const moduleDoc = { ...unifiedDoc, name, children: [module] };
	writeFileSync(
		join(OUTPUT_DIR, `${name}.json`),
		JSON.stringify(moduleDoc, null, 2),
		"utf-8",
	);
	console.log(`  ✓ ${name}.json`);
}

console.log(`\n✓ Split into ${written.size} module files`);

if (written.size === 0) {
	console.error("✗ No module files were generated");
	process.exit(1);
}
