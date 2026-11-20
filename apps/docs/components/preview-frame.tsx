"use client";

import { type ReactNode, useEffect, useState } from "react";

/**
 * The box a live component renders in. It follows the site's light/dark
 * toggle by setting the library's own `data-theme` attribute, so the
 * components switch with the page. The attribute also goes on <html>, because
 * popovers, hover cards, menus and dialogs portal to <body>, outside this box.
 */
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
			className="nui-preview not-prose flex min-h-40 items-center justify-center rounded-lg p-8"
			style={{ background: "var(--ds-bg-surface)" }}
		>
			{children}
		</div>
	);
}
