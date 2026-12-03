import { HomeLayout } from "fumadocs-ui/layouts/home";
import { VersionSelect } from "@/components/version-select";
import { baseOptions, navLinks } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { getVersions } from "@/lib/versions";

export default function Layout({ children }: LayoutProps<"/">) {
	const versionSelect = (
		<VersionSelect
			versions={getVersions()}
			urls={source.getPages().map((page) => page.url)}
			defaultFramework="react"
		/>
	);

	return (
		<HomeLayout
			{...baseOptions()}
			links={[
				...navLinks,
				{ type: "custom", secondary: true, children: versionSelect },
			]}
		>
			{children}
		</HomeLayout>
	);
}
