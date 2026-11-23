import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
	MarkdownCopyButton,
} from "fumadocs-ui/layouts/docs/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DocsLink, getMDXComponents } from "@/components/mdx";
import { source } from "@/lib/source";

type Props = { params: Promise<{ slug?: string[] }> };

/**
 * Framework that `/docs` sends readers to. Each framework's latest major lives
 * under `/docs/<framework>`, older majors under `/docs/v<major>/<framework>`.
 */
const defaultFramework = "react";

export default async function Page(props: Props) {
	const params = await props.params;
	if (!params.slug?.length) redirect(`/docs/${defaultFramework}`);
	const page = source.getPage(params.slug);
	if (!page) notFound();

	const MDX = page.data.body;

	return (
		<DocsPage toc={page.data.toc} full={page.data.full}>
			<DocsTitle>{page.data.title}</DocsTitle>
			<DocsDescription className="mb-0">
				{page.data.description}
			</DocsDescription>
			<div className="flex flex-row gap-2 items-center border-b pb-6">
				<MarkdownCopyButton markdownUrl={`${page.url}.md`} />
			</div>
			<DocsBody>
				<MDX
					components={getMDXComponents({
						a: createRelativeLink(source, page, DocsLink),
					})}
				/>
			</DocsBody>
		</DocsPage>
	);
}

export async function generateStaticParams() {
	// `/docs` itself only redirects, but still needs prerendering.
	return [{ slug: [] }, ...source.generateParams()];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
	const params = await props.params;
	const page = source.getPage(params.slug ?? []);
	if (!page) return {};

	return {
		title: page.data.title,
		description: page.data.description,
	};
}
