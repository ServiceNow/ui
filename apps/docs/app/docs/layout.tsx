import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import { DocsHeader } from "@/components/docs-header";
import { VersionSelect } from "@/components/version-select";
import { baseOptions, navLinks } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { getVersions } from "@/lib/versions";

export default function Layout({ children }: LayoutProps<"/docs">) {
	const base = baseOptions();
	const versions = getVersions();
	const urls = source.getPages().map((page) => page.url);

	return (
		<DocsLayout
			tree={source.getPageTree()}
			{...base}
			links={[
				...navLinks,
				{
					type: "custom",
					secondary: true,
					children: <VersionSelect versions={versions} urls={urls} />,
				},
			]}
			// A full-width navbar above the sidebar, like the home page's.
			nav={{ ...base.nav, mode: "top" }}
			slots={{ header: DocsHeader }}
			// Hook for the section and active-page styles in global.css.
			sidebar={{ className: "ds-docs-sidebar" }}
			// The framework switcher is hidden while React is the only framework. Once
			// there are others, delete `tabs={false}`, uncomment the config below, and
			// restore the `isVersion` import. Every framework folder, older majors
			// included, is a sidebar root; it lists each framework once, as its latest
			// major, and shows an older one only while you're in it.
			tabs={false}
			// tabs={{
			// 	transform: (tab) => {
			// 		const major = tab.url.split("/")[2];
			// 		return isVersion(major)
			// 			? { ...tab, title: <>{tab.title} {major}.x</>, unlisted: true }
			// 			: tab;
			// 	},
			// }}
		>
			{children}
		</DocsLayout>
	);
}
