import type React from "react";

// Inline so the text stays hidden in `/unstyled`, without the stylesheet.
export const visuallyHidden: React.CSSProperties = {
	position: "absolute",
	width: 1,
	height: 1,
	margin: -1,
	padding: 0,
	overflow: "hidden",
	clipPath: "inset(50%)",
	whiteSpace: "nowrap",
	border: 0,
};
