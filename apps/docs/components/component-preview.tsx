import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import type { ReactNode } from "react";
import { PreviewFrame } from "./preview-frame";

/**
 * Preview / Code tabs for a component example. `preview` is the rendered
 * example; `children` is its source as a fenced code block.
 */
export function ComponentPreview({
	preview,
	children,
}: {
	preview: ReactNode;
	children: ReactNode;
}) {
	return (
		<Tabs items={["Preview", "Code"]}>
			<Tab value="Preview">
				<PreviewFrame>{preview}</PreviewFrame>
			</Tab>
			<Tab value="Code">{children}</Tab>
		</Tabs>
	);
}
