import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";
import { withBasePath } from "@/lib/base-path";
import "./global.css";
// After global.css, which declares the layer order.
import "@servicenow/nui-react/tokens.css";

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className="flex flex-col min-h-screen">
				{/* The theme toggle also sets the library's `data-theme` for the tokens. */}
				<RootProvider
					theme={{ attribute: ["class", "data-theme"] }}
					search={{
						options: { type: "static", api: withBasePath("/api/search") },
					}}
				>
					{children}
				</RootProvider>
			</body>
		</html>
	);
}
