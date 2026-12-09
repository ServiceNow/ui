"use client";

import { track } from "@/lib/analytics";
import { useResetAfter } from "@/lib/use-reset-after";

const command = "npm install @servicenow/ui-react";

export function InstallCommand() {
	const [copied, setCopied] = useResetAfter(2000);

	async function copy() {
		await navigator.clipboard.writeText(command);
		setCopied(true);
		track("install_command_copied");
	}

	return (
		<div className="nui-home-install">
			<code>
				<span aria-hidden="true" className="nui-home-install-prompt">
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
