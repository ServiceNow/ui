import { HomeLayout } from "fumadocs-ui/layouts/home";
import { VersionSelect } from "@/components/version-select";
import { baseOptions } from "@/lib/layout.shared";
import { storybookUrl } from "@/lib/shared";
import { source } from "@/lib/source";
import { getVersions } from "@/lib/versions";

export default function Layout({ children }: LayoutProps<"/">) {
	const base = baseOptions();
	const versionSelect = (
		<VersionSelect
			versions={getVersions()}
			urls={source.getPages().map((page) => page.url)}
			defaultFramework="react"
		/>
	);

	return (
		<HomeLayout
			{...base}
			links={[
				{ text: "Docs", url: "/docs/react", active: "nested-url" },
				// A separate site, so skip Next's router and base path.
				{ text: "Storybook", url: storybookUrl, external: true },
				{
					text: (
						<>
							Now SDK
							<ExternalIcon />
						</>
					),
					url: "https://servicenow.github.io/sdk/",
					external: true,
				},
				{ type: "custom", secondary: true, children: versionSelect },
			]}
		>
			{children}
		</HomeLayout>
	);
}

/** Lucide `arrow-up-right` (ISC License, Copyright (c) Lucide Contributors 2022). */
function ExternalIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M7 7h10v10" />
			<path d="M7 17 17 7" />
		</svg>
	);
}
