// Post-build step for the static export (`output: "export"`).
//
// Next writes the Markdown route (app/llms.mdx) to out/llms.mdx/…, but the
// links in llms.txt point at out/docs/<path>.md. Move the files into place and
// drop the staging folder, which has no use on its own.
import { cp, rm, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const out = resolve(dirname(fileURLToPath(import.meta.url)), "../out");
const staged = resolve(out, "llms.mdx");

try {
	await stat(staged);
} catch {
	console.error(`finalize-export: ${staged} not found. Did "next build" run?`);
	process.exit(1);
}

// The staged tree is `llms.mdx/docs/…`, so merging it into `out` puts every
// file at `out/docs/…` (the .md pages and the per-section llms files).
await cp(staged, out, { recursive: true });
await rm(staged, { recursive: true });
console.log("finalize-export: moved out/llms.mdx/* into out/");
