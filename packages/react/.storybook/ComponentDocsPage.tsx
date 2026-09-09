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
import { docExamples } from "./doc-examples";
import { componentNameFromTitle } from "./story-title";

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
 * The marker markdown-autodocs leaves where it copied an example file in (see
 * docs/Button.md). The docs page renders that example above its own source,
 * so the page shows the component running rather than only quoting it.
 */
const EXAMPLE_MARKER = (name: string) =>
	`<!-- MARKDOWN-AUTO-DOCS:START (CODE:src=../examples/${name}.example.tsx) -->`;

/** A rendered example, boxed off from the prose around it. */
function ExamplePreview({ children }: { children: ReactNode }) {
	return (
		<div
			className="sb-unstyled"
			style={{
				border: "1px solid var(--ds-border-default)",
				borderRadius: "var(--ds-radius-md)",
				padding: 16,
				marginBottom: 16,
			}}
		>
			{children}
		</div>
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
	const componentName = componentNameFromTitle(preparedMeta.title);
	const doc = docsByComponentTitle[componentName];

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

	const markdownOptions = {
		overrides: { a: { component: DocLink }, code: CodeOrSourceMdx },
	};

	// Split the page around the example's snippet so the running example can go
	// above it. A page without a runnable example (see doc-examples.tsx) just
	// renders as one piece.
	const Example = docExamples[componentName];
	const markerAt = Example ? doc.indexOf(EXAMPLE_MARKER(componentName)) : -1;

	if (markerAt === -1) {
		return <Markdown options={markdownOptions}>{doc}</Markdown>;
	}

	return (
		<>
			<Markdown options={markdownOptions}>{doc.slice(0, markerAt)}</Markdown>
			<ExamplePreview>
				<Example />
			</ExamplePreview>
			<Markdown options={markdownOptions}>{doc.slice(markerAt)}</Markdown>
		</>
	);
}
