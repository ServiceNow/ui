/**
 * Sticky app header. Each page fills it with its own controls — the "+ New"
 * button on the list page; Back / breadcrumb / form action buttons on a form
 * page — and the styled ↔ DaisyUI route toggle always sits on the far right.
 *
 * Pinned to the top via `.lf__appbar` (position: sticky), so the whole header
 * stays above the page content as it scrolls.
 */

import type { ReactNode } from "react";
import { RouteToggle } from "./route-toggle";

export function AppHeader({ children }: { children?: ReactNode }) {
	return (
		<header className="lf__appbar">
			<div className="lf__appbar-content">{children}</div>
			<RouteToggle />
		</header>
	);
}
