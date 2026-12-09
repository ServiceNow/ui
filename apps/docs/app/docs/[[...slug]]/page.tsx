import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
} from "fumadocs-ui/layouts/notebook/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { MarkdownCopyButton } from "@/components/copy-buttons";
import { DocsLink, getMDXComponents } from "@/components/mdx";
import { withBasePath } from "@/lib/base-path";
import { defaultFramework } from "@/lib/frameworks";
import { source } from "@/lib/source";

type Props = { params: Promise<{ slug?: string[] }> };

export default async function Page(props: Props) {
	const params = await props.params;
	// `/docs` redirects to the same framework the front page starts on.
	if (!params.slug?.length) redirect(`/docs/${defaultFramework.id}`);
	const page = source.getPage(params.slug);
	if (!page) notFound();

	const MDX = page.data.body;

	return (
		<DocsPage
			toc={page.data.toc}
			full={page.data.full}
			footer={{ className: "mt-12" }}
		>
			<DocsTitle>{page.data.title}</DocsTitle>
			<DocsDescription className="mb-0">
				{page.data.description}
			</DocsDescription>
			<div className="flex flex-row gap-2 items-center border-b pb-6">
				<MarkdownCopyButton markdownUrl={withBasePath(`${page.url}.md`)} />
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
