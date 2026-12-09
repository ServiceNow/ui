import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import "./global.css";
// After global.css, which declares the layer order.
import "@servicenow/ui-react/tokens.css";

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className="flex flex-col min-h-screen">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
