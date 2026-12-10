import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { withBasePath } from "@/lib/base-path";
import { AnatomyDiagram } from "./anatomy-diagram";
import { ComponentPreview } from "./component-preview";
import { TrackedCodeBlock } from "./copy-buttons";
import { IconExplorer } from "./icon-explorer";

const SITE_FILE = /^\/[^?#]*\.[a-z0-9]+(?:[?#]|$)/i;

/** In the static export Next's router requests the wrong URL for file links
 * (`/llms.txt`, `.md`), so they get a plain `<a>` with the base path added. */
export function DocsLink({ href, ...props }: ComponentProps<"a">) {
	if (href && SITE_FILE.test(href))
		return <a href={withBasePath(href)} {...props} />;
	return <defaultMdxComponents.a href={href} {...props} />;
}

export function getMDXComponents(components?: MDXComponents) {
	return {
		...defaultMdxComponents,
		a: DocsLink,
		pre: TrackedCodeBlock,
		Tab,
		Tabs,
		AnatomyDiagram,
		ComponentPreview,
		IconExplorer,
		...components,
	} satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
	type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
