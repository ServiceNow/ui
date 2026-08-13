import {
	CodeOrSourceMdx,
	Controls,
	Description,
	Markdown,
	Primary,
	Stories,
	Subtitle,
	Title,
	useOf,
} from "@storybook/addon-docs/blocks";
import type { ReactNode } from "react";

const generatedDocs = import.meta.glob("../docs/*.md", {
	query: "?raw",
	import: "default",
	eager: true,
}) as Record<string, string>;

const docsByComponentTitle: Record<string, string> = Object.fromEntries(
	Object.entries(generatedDocs).map(([path, content]) => [
		path.replace(/^.*\/([^/]+)\.md$/, "$1"),
		content,
	]),
);

const RELATIVE_DOC_LINK = /^\.\/([A-Za-z0-9_]+)\.md$/;

/**
 * The generated docs cross-link each other with relative paths (e.g.
 * `[AlertDialog](./AlertDialog.md)`, see docs/Button.md), which don't
 * resolve to anything inside Storybook. Rewrite those into the sibling
 * component's own autodocs entry — `${title.toLowerCase()}--docs` is
 * Storybook's id for a single-word, tag-based autodocs title (verified
 * against this project's /index.json) — and force a top-level navigation
 * since docs content renders inside the `storybook-preview-iframe`, not the
 * manager frame that owns the sidebar/URL.
 */
function DocLink({ href, children }: { href?: string; children?: ReactNode }) {
	const match = href ? RELATIVE_DOC_LINK.exec(href) : null;
	if (!match) return <a href={href}>{children}</a>;
	const targetPath = `${import.meta.env.BASE_URL}?path=/docs/${match[1].toLowerCase()}--docs`;
	return (
		<a href={targetPath} target="_top">
			{children}
		</a>
	);
}

/**
 * Storybook's stock DocsPage builds its Props/Types tables from react-docgen,
 * which this repo doesn't use — prop docs come from TypeDoc instead (see
 * `docs:generate` in package.json) and land pre-rendered in
 * `docs/<Title>.md`, one file per component. Render that file directly when
 * one matches the story's title; fall back to the stock sections for
 * anything without a generated doc (e.g. src/stories/Examples.stories.tsx).
 */
export function ComponentDocsPage() {
	const { preparedMeta } = useOf("meta", ["meta"]);
	const doc = docsByComponentTitle[preparedMeta.title];

	if (!doc) {
		return (
			<>
				<Title />
				<Subtitle />
				<Description />
				<Primary />
				<Controls />
				<Stories />
			</>
		);
	}

	return (
		<Markdown
			options={{
				overrides: { a: { component: DocLink }, code: CodeOrSourceMdx },
			}}
		>
			{doc}
		</Markdown>
	);
}
