import type { ReactNode } from "react";

/**
 * Inline markdown for short prop summaries: `code`, **bold**, *italic* and
 * [text](https://url). Anything else, including block syntax, stays as text.
 * Only http(s) links render as links.
 */
const INLINE =
	/`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

export function renderInlineMarkdown(text: string): ReactNode[] {
	const nodes: ReactNode[] = [];
	let last = 0;
	for (const m of text.matchAll(INLINE)) {
		const key = nodes.length;
		if (m.index > last) nodes.push(text.slice(last, m.index));
		const [, code, bold, italic, label, href] = m;
		if (code !== undefined) {
			nodes.push(
				<code
					key={key}
					className="rounded bg-fd-secondary px-1 py-0.5 font-mono text-[0.85em]"
				>
					{code}
				</code>,
			);
		} else if (bold !== undefined) {
			nodes.push(<strong key={key}>{bold}</strong>);
		} else if (italic !== undefined) {
			nodes.push(<em key={key}>{italic}</em>);
		} else {
			nodes.push(
				<a
					key={key}
					href={href}
					target="_blank"
					rel="noreferrer"
					className="underline"
				>
					{label}
				</a>,
			);
		}
		last = m.index + m[0].length;
	}
	if (last < text.length) nodes.push(text.slice(last));
	return nodes;
}
