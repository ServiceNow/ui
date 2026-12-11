"use client";

import { type ReactNode, useEffect, useState } from "react";

/** Sets the library's `data-theme` from the site theme, on <html> too because
 * popovers, menus and dialogs portal to <body>. */
export function PreviewFrame({ children }: { children: ReactNode }) {
	const [dark, setDark] = useState(false);

	useEffect(() => {
		const html = document.documentElement;
		const sync = () => {
			const isDark = html.classList.contains("dark");
			setDark(isDark);
			html.dataset.theme = isDark ? "dark" : "light";
		};
		sync();
		const observer = new MutationObserver(sync);
		observer.observe(html, { attributes: true, attributeFilter: ["class"] });
		return () => observer.disconnect();
	}, []);

	return (
		<div
			data-theme={dark ? "dark" : "light"}
			className="ds-docs-preview not-prose flex min-h-40 items-center justify-center rounded-lg p-8"
			style={{ background: "var(--ds-bg-surface)" }}
		>
			{children}
		</div>
	);
}
