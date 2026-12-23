"use client";

import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { track } from "@/lib/analytics";
import { PreviewFrame } from "./preview-frame";

const TABS = ["Preview", "Code"];

/**
 * Preview / Code tabs. `children` is the source as a fenced code block.
 * `playground` names an example that can open in the playground; `template`
 * names a playground template to open instead.
 */
export function ComponentPreview({
	preview,
	playground,
	template,
	defaultTab = "Preview",
	children,
}: {
	preview: ReactNode;
	playground?: string;
	template?: string;
	defaultTab?: "Preview" | "Code";
	children: ReactNode;
}) {
	// Fumadocs' Tabs takes no change handler; tabs inside these panels don't count.
	const onTabClick = (event: MouseEvent<HTMLElement>) => {
		const tab = (event.target as Element).closest('[role="tab"]');
		if (!tab || tab.getAttribute("aria-selected") === "true") return;
		const panel = tab.closest('[role="tabpanel"]');
		if (panel && event.currentTarget.contains(panel)) return;
		track("preview_tab_switched", {
			tab: tab.textContent ?? "",
			example: playground,
			template,
		});
	};

	return (
		<div className="relative" onClickCapture={onTabClick}>
			<Tabs items={TABS} defaultIndex={TABS.indexOf(defaultTab)}>
				<Tab value="Preview">
					<PreviewFrame>{preview}</PreviewFrame>
				</Tab>
				<Tab value="Code">{children}</Tab>
			</Tabs>
			{(playground || template) && (
				<Link
					href={
						playground
							? `/playground?example=${encodeURIComponent(playground)}`
							: `/playground?template=${encodeURIComponent(template as string)}`
					}
					onClick={() =>
						track("playground_opened", { example: playground, template })
					}
					className="not-prose absolute end-3 top-2 inline-flex h-7 items-center rounded-md border bg-fd-background px-2.5 text-xs font-medium text-fd-muted-foreground no-underline transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
				>
					Open in Playground
				</Link>
			)}
		</div>
	);
}
