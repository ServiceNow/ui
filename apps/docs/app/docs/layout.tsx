import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { VersionSelect } from "@/components/version-select";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { getVersions, isVersion } from "@/lib/versions";

export default function Layout({ children }: LayoutProps<"/docs">) {
	const base = baseOptions();
	const versions = getVersions();
	const urls = source.getPages().map((page) => page.url);

	return (
		<DocsLayout
			tree={source.getPageTree()}
			{...base}
			nav={{
				...base.nav,
				children: <VersionSelect versions={versions} urls={urls} />,
			}}
			// Every framework folder is a sidebar root, including the older majors
			// under content/docs/v<major>/. List each framework once, as its latest
			// major (/docs/<framework>); an older one only shows while you're in it.
			// The version select switches majors.
			// Hook for the section and active-page styles in global.css.
			sidebar={{ className: "nui-sidebar" }}
			tabs={{
				transform: (tab) => {
					const major = tab.url.split("/")[2];
					return isVersion(major)
						? {
								...tab,
								title: (
									<>
										{tab.title} {major}.x
									</>
								),
								unlisted: true,
							}
						: tab;
				},
			}}
		>
			{children}
		</DocsLayout>
	);
}
