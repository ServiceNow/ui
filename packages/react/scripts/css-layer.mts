/**
 * PostCSS plugin that moves a stylesheet's rules into `@layer <name>`, so any
 * unlayered consumer CSS beats them regardless of specificity.
 *
 * Only files under `dir` are wrapped. Run it after postcss-import, so inlined
 * imports (tokens.css) land inside the layer too.
 *
 * Consumed by tsup.config.ts (dist) and .storybook/main.ts (Storybook), so
 * both render the same cascade.
 */
import { sep } from "node:path";
import type { Plugin } from "postcss";

export function wrapInLayer({
	name,
	dir,
}: {
	name: string;
	dir: string;
}): Plugin {
	return {
		postcssPlugin: "wrap-in-layer",
		Once(root, { AtRule }) {
			const file = root.source?.input.file;
			if (!file?.startsWith(dir + sep)) return;
			// `@charset` and `@import` must stay at the top level.
			const nodes = root.nodes.filter(
				(n) => !(n.type === "atrule" && /^(charset|import)$/.test(n.name)),
			);
			if (nodes.length === 0) return;
			const layer = new AtRule({ name: "layer", params: name });
			layer.append(...nodes);
			root.append(layer);
		},
	};
}
