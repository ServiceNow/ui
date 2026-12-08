/** A package anatomy SVG, inlined so its token colours follow the site theme. */
export function AnatomyDiagram({ svg }: { svg: string }) {
	return (
		<div
			className="not-prose my-6 [&>svg]:h-auto [&>svg]:w-full"
			dangerouslySetInnerHTML={{ __html: svg }}
		/>
	);
}
