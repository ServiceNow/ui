import {
	parseCodeBlockAttributes,
	rehypeCodeDefaultOptions,
} from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";
import { remarkSiteUrl } from "./lib/remark-site-url";

const { parseMetaString } = rehypeCodeDefaultOptions;

export default defineConfig({
	mdxOptions: {
		remarkPlugins: (plugins) => [...plugins, remarkSiteUrl],
		rehypeCodeOptions: {
			...rehypeCodeDefaultOptions,
			// Adds `prompt="name"` to the code block attributes Fumadocs keeps, as
			// `data-prompt` on the `pre`, so copying a prompt is tracked as one.
			parseMetaString(meta, ...args) {
				const { attributes, rest } = parseCodeBlockAttributes(meta, ["prompt"]);
				const data = parseMetaString?.(rest, ...args) ?? {};
				if (typeof attributes.prompt === "string") {
					data["data-prompt"] = attributes.prompt;
				}
				return data;
			},
		},
	},
});
