import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import Link from "next/link";
import type { ReactNode } from "react";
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
	return (
		<div className="relative">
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
					className="not-prose absolute end-3 top-2 inline-flex h-7 items-center rounded-md border bg-fd-background px-2.5 text-xs font-medium text-fd-muted-foreground no-underline transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
				>
					Open in Playground
				</Link>
			)}
		</div>
	);
}
