import type { Pluggable } from "unified";

/** The public address of the docs, once the repo is public. */
const PUBLIC_URL = "https://servicenow.github.io/ui";

/**
 * Where the site is served from, with no trailing slash. Set `DOCS_SITE_URL`
 * to override it, for example for a preview. Otherwise a build uses the public
 * address and the dev server uses localhost.
 */
export const siteUrl = (
	process.env.DOCS_SITE_URL ??
	(process.env.NODE_ENV === "development"
		? "http://localhost:3000"
		: PUBLIC_URL)
).replace(/\/+$/, "");

export const SITE_URL_TOKEN = "%SITE_URL%";

type MdNode = { value?: string; children?: MdNode[] };

function replaceIn(node: MdNode) {
	if (typeof node.value === "string" && node.value.includes(SITE_URL_TOKEN)) {
		node.value = node.value.replaceAll(SITE_URL_TOKEN, siteUrl);
	}
	for (const child of node.children ?? []) replaceIn(child);
}

/**
 * Replaces `%SITE_URL%` in text, inline code, and code blocks of the rendered
 * page. The Markdown copies skip this plugin; `serveLlms` in llms-response.ts
 * replaces the token there.
 */
export const remarkSiteUrl: Pluggable = () => (tree) =>
	replaceIn(tree as MdNode);
