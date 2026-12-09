"use client";

import { RootProvider } from "fumadocs-ui/provider/next";
import { lazy, type ReactNode } from "react";

const SearchDialog = lazy(() => import("./search-dialog"));

export function Providers({ children }: { children: ReactNode }) {
	return (
		// The theme toggle also sets the library's `data-theme` for the tokens.
		<RootProvider
			theme={{ attribute: ["class", "data-theme"] }}
			search={{ SearchDialog }}
		>
			{children}
		</RootProvider>
	);
}
