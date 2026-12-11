import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import { siteUrl } from "@/lib/remark-site-url";
import { appName } from "@/lib/shared";
import "./global.css";
// After global.css, which declares the layer order.
import "@servicenow/ui-react/tokens.css";

export const metadata: Metadata = {
	metadataBase: new URL(`${siteUrl}/`),
	title: { default: appName, template: `%s | ${appName}` },
	description:
		"Horizon components for the client side of ServiceNow apps built with the Now SDK.",
	// PR previews copy the live site, so keep them out of search results.
	robots: process.env.DOCS_NOINDEX
		? { index: false, follow: false }
		: undefined,
};

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className="flex flex-col min-h-screen">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
