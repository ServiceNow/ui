import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { withBasePath } from "@/lib/base-path";
import { ComponentPreview } from "./component-preview";

const SITE_FILE = /^\/[^?#]*\.[a-z0-9]+(?:[?#]|$)/i;

/**
 * Next's client router only navigates between pages. In the static export it
 * turns a link to a file the site serves (`/llms.txt`, a page's `.md`) into a
 * request for the wrong URL, so those get a plain `<a>` and a full page load.
 * Next adds the base path only to its own links, so add it here.
 */
export function DocsLink({ href, ...props }: ComponentProps<"a">) {
	if (href && SITE_FILE.test(href))
		return <a href={withBasePath(href)} {...props} />;
	return <defaultMdxComponents.a href={href} {...props} />;
}

export function getMDXComponents(components?: MDXComponents) {
	return {
		...defaultMdxComponents,
		a: DocsLink,
		Tab,
		Tabs,
		ComponentPreview,
		...components,
	} satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
	type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
