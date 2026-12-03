/** The sub-path the site is served from (`DOCS_BASE_PATH`), or "" at the root. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefixes a root-relative URL with the base path. */
export const withBasePath = (url: string) => `${basePath}${url}`;

/**
 * Prefixes the root-relative Markdown links (`](/docs/…)`) of generated llms
 * output, so they resolve under a sub-path.
 */
export const prefixMarkdownLinks = (text: string) =>
	basePath ? text.replace(/\]\(\/(?!\/)/g, `](${basePath}/`) : text;
