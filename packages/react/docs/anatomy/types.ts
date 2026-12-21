import type React from "react";

/** A rectangle in the diagram's coordinate space (SVG user units). */
export type Box = { x: number; y: number; w: number; h: number };

/** One piece of the wireframe. `muted` draws a lighter fill. */
export type Shape = {
	box: Box;
	kind:
		| "page"
		| "overlay"
		| "panel"
		| "bar"
		| "button"
		| "icon"
		| "frame"
		| "chevron"
		| "arrow";
	tone?: "strong" | "muted";
	dashed?: boolean;
	/** Which way a chevron or arrow points. Defaults to `down`. */
	facing?: "up" | "down" | "right";
};

/**
 * `export`: imported from the entry point. `built-in`: rendered by its parent.
 * `region`: rendered by the component itself and matched by class.
 * `companion`: a component from another entry point.
 */
export type AnatomyPart = {
	name: string;
	kind: "export" | "built-in" | "region" | "companion";
	parent?: string;
	/** A companion's entry point. */
	entry?: string;
	/**
	 * Where the part lands in the DOM when that differs from where you write it
	 * in JSX. The structure test checks containment against this part instead.
	 * The test can't check `parent` for such a part; check it by hand.
	 */
	renderedIn?: string;
	element?: string;
	role?: string;
	/**
	 * The exported component that renders a built-in part or region, such as
	 * `FormMessages`. The tree and the diagram show it instead of the element.
	 */
	component?: string;
	className?: string;
	/** The component doesn't forward `data-anatomy`, so the test finds it by class. */
	matchByClass?: true;
	props?: readonly string[];
	required?: boolean;
	optional?: boolean;
	note: string;
	box?: Box;
	label?: "left" | "right";
	/** Where the leader line ends. Defaults to the middle of the box's labelled side. */
	anchor?: { x: number; y: number };
	/** Rendered next to its parent (same container), not inside it. */
	beside?: true;
};

/**
 * `part`'s `attribute` holds the id of `target`. A reference the structure
 * test can't observe sets `tested: false` and says why.
 */
export type AnatomyReference = {
	part: string;
	attribute: string;
	target: string;
	phrase: string;
} & ({ tested?: undefined } | { tested: false; reason: string });

export type Anatomy = {
	component: string;
	entry: string;
	size: { w: number; h: number };
	shapes: Shape[];
	parts: AnatomyPart[];
	references: AnatomyReference[];
};

/**
 * Renders the component open, with `data-anatomy` naming every exported part
 * that renders an element.
 */
export type AnatomyFixture = {
	module: Record<string, unknown>;
	render: () => React.ReactElement;
	open?: () => void;
};

export function defineAnatomy(anatomy: Anatomy): Anatomy {
	return anatomy;
}
