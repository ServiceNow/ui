import {
	CodeOrSourceMdx,
	Controls,
	Description,
	DocsContext,
	Markdown,
	Primary,
	Stories,
	Subtitle,
	Title,
	useOf,
} from "@storybook/addon-docs/blocks";
import { type ReactNode, useContext, useEffect, useMemo } from "react";
import { docExamples } from "./doc-examples";
import { componentNameFromTitle } from "./story-title";
import { useThemeGlobals } from "./theme-globals";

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

const RELATIVE_DOC_LINK = /^\.\/([A-Za-z0-9_]+)\.md(#[^\s]*)?$/;

/**
 * Map each component name (the title's last segment, see story-title.ts) to
 * its docs entry id in the story index — so links follow wherever a
 * component sits in the sidebar hierarchy instead of guessing the id from
 * the name. `store` isn't on the public DocsContextProps type, but the
 * runtime DocsContext carries it.
 */
function useDocsIdsByComponent(): Record<string, string> {
	const docsContext = useContext(DocsContext);
	return useMemo(() => {
		const { store } = docsContext as unknown as {
			store?: {
				storyIndex?: {
					entries?: Record<string, { type: string; title: string }>;
				};
			};
		};
		const entries = store?.storyIndex?.entries ?? {};
		return Object.fromEntries(
			Object.entries(entries)
				.filter(([, entry]) => entry.type === "docs")
				.map(([id, entry]) => [componentNameFromTitle(entry.title), id]),
		);
	}, [docsContext]);
}

/**
 * The generated docs cross-link each other with relative paths (e.g.
 * `[AlertDialog](./AlertDialog.md)`, see docs/Button.md), which don't
 * resolve to anything inside Storybook. Rewrite those into the target
 * component's docs entry, looked up in the story index, and force a
 * top-level navigation since docs content renders inside the
 * `storybook-preview-iframe`, not the manager frame that owns the
 * sidebar/URL. A link to a doc with no Storybook page renders as plain text.
 */
function DocLink({ href, children }: { href?: string; children?: ReactNode }) {
	const docsIds = useDocsIdsByComponent();
	const match = href ? RELATIVE_DOC_LINK.exec(href) : null;
	if (!match) return <a href={href}>{children}</a>;
	const [, name, hash = ""] = match;
	const docsId = docsIds[name];
	// No Storybook page to link to (hooks, NowField, registry, …): keep the
	// text, drop the link rather than leave one that goes nowhere.
	if (!docsId) return <>{children}</>;
	return (
		<a
			href={`${import.meta.env.BASE_URL}?path=/docs/${docsId}${hash}`}
			target="_top"
		>
			{children}
		</a>
	);
}

/** How long after load the page may still shift under a deep link. */
const ANCHOR_SETTLE_MS = 3000;

/**
 * Storybook's DocsContainer scrolls to the manager URL's `#hash` once, 200ms
 * after mount — but the examples on these pages finish rendering after that
 * and push the heading back down, so a cross-page link like
 * `./FieldWrapper.md#also-exported` lands well above its target. Keep the
 * target in view while the layout settles, and stop as soon as the user
 * scrolls on their own.
 */
function useScrollToAnchorWhileSettling() {
	useEffect(() => {
		let hash: string;
		try {
			hash = decodeURIComponent(window.parent.location.hash.slice(1));
		} catch {
			return;
		}
		if (!hash) return;
		const scroll = () => document.getElementById(hash)?.scrollIntoView();
		const observer = new ResizeObserver(scroll);
		const stop = () => {
			observer.disconnect();
			clearTimeout(timer);
			window.removeEventListener("wheel", stop);
			window.removeEventListener("touchmove", stop);
			window.removeEventListener("keydown", stop);
		};
		const timer = setTimeout(stop, ANCHOR_SETTLE_MS);
		observer.observe(document.body);
		window.addEventListener("wheel", stop, { passive: true });
		window.addEventListener("touchmove", stop, { passive: true });
		window.addEventListener("keydown", stop);
		return stop;
	}, []);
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
	useThemeGlobals();
	useScrollToAnchorWhileSettling();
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
