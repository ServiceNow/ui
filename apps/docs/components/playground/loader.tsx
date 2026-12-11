"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const Loading = () => (
	<div className="ds-docs-pg ds-docs-pg-loading">Loading playground…</div>
);

// Client only: the playground evaluates code in the browser.
const Playground = dynamic(() => import("./playground"), {
	ssr: false,
	loading: Loading,
});

// Not `window.location`, which can lag behind after a link click.
function WithParams() {
	const params = useSearchParams();
	return (
		<Playground
			example={params.get("example")}
			template={params.get("template")}
		/>
	);
}

export function PlaygroundLoader() {
	return (
		<Suspense fallback={<Loading />}>
			<WithParams />
		</Suspense>
	);
}
