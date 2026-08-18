#!/usr/bin/env tsx
/**
 * Fail if the checked-in docs are stale.
 *
 * Snapshots `docs/`, regenerates everything, and compares. A difference means
 * someone changed a JSDoc comment or an example without re-running
 * `pnpm run docs:generate`, so the committed tables no longer describe the code.
 *
 * Content-compared rather than git-compared, so it works on a dirty tree, in a
 * pre-commit hook, and in CI alike. The regenerated files are left in place —
 * on failure they're exactly what should be committed.
 */

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DOCS_DIR = "./docs";

/**
 * The committed pages only. `docs/typedoc/` and `docs/generated/` are build
 * intermediates — gitignored, and their content already lives inside these
 * pages between the autodocs markers.
 */
function snapshot(): Map<string, string> {
	const pages = readdirSync(DOCS_DIR, { withFileTypes: true })
		.filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
		.map((entry) => join(DOCS_DIR, entry.name))
		.sort();
	return new Map(pages.map((path) => [path, readFileSync(path, "utf-8")]));
}

const before = snapshot();

console.log(`Regenerating docs (${before.size} pages checked)...\n`);
try {
	execFileSync("pnpm", ["run", "docs:generate"], { stdio: "inherit" });
} catch {
	console.error("\n✗ Doc generation failed");
	process.exit(1);
}

const after = snapshot();
const stale: string[] = [];

for (const [path, content] of after) {
	if (before.get(path) !== content) stale.push(path);
}
for (const path of before.keys()) {
	if (!after.has(path)) stale.push(`${path} (no longer generated)`);
}

if (stale.length > 0) {
	console.error(
		`\n✗ ${stale.length} page(s) were out of date:\n${stale.map((f) => `  ${f}`).join("\n")}\n\n` +
			"They have been regenerated — commit the result.",
	);
	process.exit(1);
}

console.log("\n✓ Docs are up to date");
