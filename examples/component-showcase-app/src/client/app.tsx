/**
 * Entry component for the showcase UI page. The Showcase itself lives in
 * ./Showcase.tsx and renders every primitive exported by
 * `@servicenow/react-components`.
 */

import React from "react";
import { Showcase } from "./Showcase";
import { useMeasuredHeightVar } from "./use-measured-height-var";

export default function App() {
	const toolbarRef = React.useRef<HTMLDivElement>(null);
	useMeasuredHeightVar(toolbarRef, "--showcase-toolbar-height");

	return (
		<>
			<div className="showcase-toolbar" ref={toolbarRef} />
			<Showcase />
		</>
	);
}
