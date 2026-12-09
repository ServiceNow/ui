export const EXAMPLE = "example:";
export const MINE = "mine-";

export type TemplateKind = "built-in" | "docs-example" | "mine";

/** Names only shipped templates: a template of your own sends its kind. */
export function templateInfo(slug: string): {
	template?: string;
	kind: TemplateKind;
} {
	if (slug.startsWith(EXAMPLE))
		return { template: slug.slice(EXAMPLE.length), kind: "docs-example" };
	if (slug.startsWith(MINE)) return { kind: "mine" };
	return { template: slug, kind: "built-in" };
}
