import { RootProvider } from "fumadocs-ui/provider/next";
import type { ReactNode } from "react";
import { withBasePath } from "@/lib/base-path";
import "./global.css";
// After global.css: the tokens ship in `@layer nui`, and global.css has to
// declare the layer order first so `nui` stays last.
import "@servicenow/nui-react/tokens.css";

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className="flex flex-col min-h-screen">
				{/* The theme toggle also sets the library's own `data-theme`, so
				    the Horizon tokens the site theme is built from switch with it. */}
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
