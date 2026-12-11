"use client";

import { track } from "@/lib/analytics";
import { useResetAfter } from "@/lib/use-reset-after";
import { useFramework } from "./framework";

export function InstallCommand() {
	const [copied, setCopied] = useResetAfter(2000);
	const command = `npm install ${useFramework().framework.pkg}`;

	async function copy() {
		await navigator.clipboard.writeText(command);
		setCopied(true);
		track("install_command_copied");
	}

	return (
		<div className="ds-docs-home-install">
			<code>
				<span aria-hidden="true" className="ds-docs-home-install-prompt">
					$
				</span>
				{command}
			</code>
			<button
				type="button"
				onClick={copy}
				aria-label={copied ? "Copied" : "Copy install command"}
			>
				<span aria-hidden="true" data-shown={!copied}>
					Copy
				</span>
				<span aria-hidden="true" data-shown={copied}>
					Copied
				</span>
			</button>
		</div>
	);
}
