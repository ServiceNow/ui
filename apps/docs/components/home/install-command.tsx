"use client";

import { useEffect, useState } from "react";

const command = "npm install @servicenow/nui-react";

export function InstallCommand() {
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(timer);
	}, [copied]);

	async function copy() {
		await navigator.clipboard.writeText(command);
		setCopied(true);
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
				{/* Both labels sit in the same grid cell, so the button is always as
				    wide as "Copied" and the row doesn't wrap when the label changes. */}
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
