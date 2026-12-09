"use client";

import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { MarkdownCopyButton as FumadocsMarkdownCopyButton } from "fumadocs-ui/layouts/notebook/page";
import type { ComponentProps, MouseEvent } from "react";
import { track } from "@/lib/analytics";

// Fumadocs sets its own onClick on both, so these listen in the capture phase.

export function MarkdownCopyButton(
	props: ComponentProps<typeof FumadocsMarkdownCopyButton>,
) {
	return (
		<FumadocsMarkdownCopyButton
			{...props}
			onClickCapture={() => track("markdown_copied")}
		/>
	);
}

/** Fumadocs' default `pre`. Its only button is Copy. A block written with
 * `prompt="name"` (see source.config.ts) is an AI prompt. */
export function TrackedCodeBlock(
	props: ComponentProps<"pre"> & { "data-prompt"?: string },
) {
	const onClick = (event: MouseEvent) => {
		if (!(event.target as Element).closest("button")) return;
		const prompt = props["data-prompt"];
		if (prompt) {
			track("agent_prompt_copied", { prompt });
			return;
		}
		track("code_copied", {
			title: typeof props.title === "string" ? props.title : undefined,
		});
	};
	return (
		<CodeBlock {...props} onClickCapture={onClick}>
			<Pre>{props.children}</Pre>
		</CodeBlock>
	);
}
