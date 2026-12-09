import { defineConfig } from "fumadocs-mdx/config";
import { remarkSiteUrl } from "./lib/remark-site-url";

export default defineConfig({
	mdxOptions: {
		remarkPlugins: (plugins) => [...plugins, remarkSiteUrl],
	},
});
