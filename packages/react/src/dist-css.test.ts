/**
 * Checks the built output, not the source: the styled/unstyled split is made
 * by tsup's rewriteToStyled plugin, so only dist/ shows whether each styled
 * entry imports the CSS for the classes it renders, whether tokens ship once
 * in tokens.css, and whether every stylesheet is layered. Requires
 * `pnpm build`.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import postcss from "postcss";
import { describe, expect, it } from "vitest";

const dist = resolve(import.meta.dirname, "../dist");

/** A `ds-*` class in JS; a trailing `${` marks a template-literal prefix. */
const JS_CLASS = /(?<![\w-])(ds-[a-z][\w-]*)(\$\{)?/g;
const CSS_CLASS = /\.(ds-[a-z][\w-]*)/g;
const CSS_IMPORT = /^import "\.\/([\w-]+\.css)";$/gm;

const read = (file: string) => readFileSync(resolve(dist, file), "utf8");
const cssImports = (js: string) =>
	[...js.matchAll(CSS_IMPORT)].map((m) => m[1]);
const cssClasses = (files: string[]) =>
	new Set(
		files.flatMap((f) => [...read(f).matchAll(CSS_CLASS)].map((m) => m[1])),
	);

if (!existsSync(dist)) {
	throw new Error("dist/ not found, run `pnpm build` first");
}

describe("built CSS wiring", () => {
	const files = readdirSync(dist);
	const styledEntries = files.filter(
		(f) => f.endsWith(".js") && f !== "unstyled.js",
	);
	const unstyledEntries = [
		"unstyled.js",
		...readdirSync(resolve(dist, "unstyled"))
			.filter((f) => f.endsWith(".js"))
			.map((f) => `unstyled/${f}`),
	];
	// Classes with no rule anywhere are JS hooks, not styling, so are skipped.
	const styledAnywhere = cssClasses(files.filter((f) => f.endsWith(".css")));

	it.each(
		styledEntries,
	)("%s imports the CSS for every ds-* class it renders", (entry) => {
		const js = read(entry);
		const imported = [...cssClasses(cssImports(js))];
		const missing = new Set<string>();
		for (const [, name, template] of js.matchAll(JS_CLASS)) {
			const matches = (c: string) =>
				template ? c.startsWith(name) : c === name;
			if ([...styledAnywhere].some(matches) && !imported.some(matches)) {
				missing.add(name);
			}
		}
		expect([...missing]).toEqual([]);
	});

	it.each(
		styledEntries.filter((f) => cssImports(read(f)).length > 0),
	)("%s imports tokens.css with its other CSS", (entry) => {
		expect(cssImports(read(entry))).toContain("tokens.css");
	});

	it.each(
		files.filter((f) => f.endsWith(".css") && f !== "tokens.css"),
	)("%s defines no :root tokens", (file) => {
		const roots: string[] = [];
		postcss.parse(read(file)).walkRules(":root", (r) => {
			roots.push(r.toString().slice(0, 60));
		});
		expect(roots).toEqual([]);
	});

	it.each(unstyledEntries)("%s imports no CSS", (entry) => {
		expect(cssImports(read(entry))).toEqual([]);
	});

	it.each(
		files.filter((f) => f.endsWith(".css")),
	)("%s has no rules outside @layer nui", (file) => {
		const outside = postcss
			.parse(read(file))
			.nodes.filter(
				(n) =>
					n.type !== "comment" &&
					!(n.type === "atrule" && n.name === "layer" && n.params === "nui"),
			)
			.map((n) => n.toString().slice(0, 60));
		expect(outside).toEqual([]);
	});
});
