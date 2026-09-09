/**
 * Story titles carry a sidebar group prefix (e.g. "Components/Accordion",
 * "Primitives/Input") and can carry trailing display decoration (e.g. the
 * "NowForm 🌟" icon suffix) — neither of which is part of the component's
 * identity. Strip both down to the bare component name so docs/example
 * lookups and the live-instance decorator keep matching regardless of how
 * a title is grouped or decorated for the sidebar.
 */
export function componentNameFromTitle(title: string): string {
	const segments = title.split("/");
	return segments[segments.length - 1].trim().split(/\s+/)[0];
}
