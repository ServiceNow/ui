import { render } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { SpinnerIcon } from "./SpinnerIcon";

describe("SpinnerIcon", () => {
	it("renders a 15×15 svg with the ds-spinner class", () => {
		const { container } = render(<SpinnerIcon />);
		const svg = container.querySelector("svg");
		expect(svg).not.toBeNull();
		expect(svg).toHaveClass("ds-spinner");
		expect(svg).toHaveAttribute("width", "15");
		expect(svg).toHaveAttribute("height", "15");
	});

	it("strokes with currentColor by default and with `color` when set", () => {
		const { container, rerender } = render(<SpinnerIcon />);
		const strokes = () =>
			[...container.querySelectorAll("circle, path")].map((el) =>
				el.getAttribute("stroke"),
			);
		expect(strokes()).toEqual(["currentColor", "currentColor"]);
		rerender(<SpinnerIcon color="red" />);
		expect(strokes()).toEqual(["red", "red"]);
	});

	it("keeps ds-spinner next to a className and spreads other attributes", () => {
		const { getByRole } = render(
			<SpinnerIcon className="mine" role="status" aria-label="Loading" />,
		);
		const svg = getByRole("status", { name: "Loading" });
		expect(svg).toHaveClass("ds-spinner", "mine");
	});

	it("forwards its ref to the svg", () => {
		const ref = React.createRef<SVGSVGElement>();
		render(<SpinnerIcon ref={ref} />);
		expect(ref.current?.tagName).toBe("svg");
	});
});
