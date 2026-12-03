import { llms, loader } from "fumadocs-core/source";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { withBasePath } from "./base-path";
import { docsRoute } from "./shared";

const docs = defineDocs({
	dir: "content/docs",
	docs: {
		schema: pageSchema,
		postprocess: {
			includeProcessedMarkdown: true,
		},
	},
	meta: {
		schema: metaSchema,
	},
});

export const source = loader({
	baseUrl: docsRoute,
	source: docs.toFumadocsSource(),
});

export const docsLlms = llms(source, {
	renderPage: async (page) => `# ${page.data.title} (${withBasePath(page.url)})

${await page.data.getText("processed")}`,
});
