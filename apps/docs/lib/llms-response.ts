import { prefixMarkdownLinks } from "./base-path";
import { SITE_URL_TOKEN, siteUrl } from "./remark-site-url";
import { docsLlms } from "./source";

/**
 * Serves a generated llms file with its links prefixed by the base path and the
 * site address filled in. The processed Markdown skips the remark plugin.
 */
export async function serveLlms(path: string) {
	const response = await docsLlms.serve(path);
	if (!response) return undefined;
	return new Response(
		prefixMarkdownLinks(await response.text()).replaceAll(
			SITE_URL_TOKEN,
			siteUrl,
		),
		{
			headers: response.headers,
		},
	);
}
