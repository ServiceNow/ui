import type { BaseLayoutProps, LinkItemType } from "fumadocs-ui/layouts/shared";
import { ExternalIcon } from "@/components/icons";
import { appName, githubUrl } from "./shared";

export function baseOptions(): BaseLayoutProps {
	return {
		nav: {
			title: appName,
		},
		githubUrl,
	};
}

/** Navbar links shared by the home and docs layouts. */
export const navLinks: LinkItemType[] = [
	{ text: "Docs", url: "/docs/react", active: "nested-url" },
	{ text: "Playground", url: "/playground", active: "url" },
	{
		text: (
			<span className="inline-flex items-center gap-1">
				Now SDK
				<ExternalIcon />
			</span>
		),
		url: "https://servicenow.github.io/sdk/",
		external: true,
	},
];
