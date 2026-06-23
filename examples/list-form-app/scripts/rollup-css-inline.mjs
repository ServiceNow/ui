/**
 * Rollup plugin: resolve `?inline` CSS imports as JS string modules.
 *
 * Usage:
 *   import daisyCss from "./daisy.css?inline";
 *   // daisyCss is a string containing the raw CSS text
 *
 * This bypasses the SDK CSS parser so modern CSS features (color-mix,
 * oklch, CSS nesting, etc.) are preserved.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const SUFFIX = "?inline";

export default function cssInline() {
	return {
		name: "css-inline",

		resolveId(source, importer) {
			if (!source.endsWith(SUFFIX)) return null;
			const cssPath = source.slice(0, -SUFFIX.length);
			const resolved = resolve(dirname(importer), cssPath);
			// Return a virtual id the load hook can recognise
			return resolved + SUFFIX;
		},

		load(id) {
			if (!id.endsWith(SUFFIX)) return null;
			const cssPath = id.slice(0, -SUFFIX.length);
			const css = readFileSync(cssPath, "utf8");
			return `export default ${JSON.stringify(css)};`;
		},
	};
}
