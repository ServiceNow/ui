import { prefixMarkdownLinks } from "./base-path";
import { SITE_URL_TOKEN, siteUrl } from "./remark-site-url";
import { docsLlms } from "./source";

// The `prompt="name"` code block attribute only tags copies for analytics.
const PROMPT_ATTRIBUTE = /^(\s*```\w*) prompt="[^"]*"/gm;

/**
 * Serves a generated llms file with its links prefixed by the base path, the
 * site address filled in, and the `prompt` attributes taken out. The processed
 * Markdown skips the remark plugin.
 */
export async function serveLlms(path: string) {
	const response = await docsLlms.serve(path);
	if (!response) return undefined;
	return new Response(
		prefixMarkdownLinks(await response.text())
			.replaceAll(SITE_URL_TOKEN, siteUrl)
			.replace(PROMPT_ATTRIBUTE, "$1"),
		{
			headers: response.headers,
		},
	);
}
