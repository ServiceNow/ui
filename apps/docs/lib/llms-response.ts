import { prefixMarkdownLinks } from "./base-path";
import { docsLlms } from "./source";

/** Serves a generated llms file with its links prefixed by the base path. */
export async function serveLlms(path: string) {
	const response = await docsLlms.serve(path);
	if (!response) return undefined;
	return new Response(prefixMarkdownLinks(await response.text()), {
		headers: response.headers,
	});
}
