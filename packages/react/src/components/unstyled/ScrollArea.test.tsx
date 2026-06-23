import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { ScrollArea } from "./ScrollArea";

describe("ScrollArea", () => {
	describe("base class", () => {
		it("always applies ds-scroll-root to the root", () => {
			const { container } = render(<ScrollArea />);
			expect(container.firstChild).toHaveClass("ds-scroll-root");
		});
	});

	describe("viewport", () => {
		it("renders a viewport with ds-scroll-viewport class", () => {
			const { container } = render(<ScrollArea />);
			expect(
				container.querySelector(".ds-scroll-viewport"),
			).toBeInTheDocument();
		});

		it("merges viewportClassName onto the viewport element", () => {
			const { container } = render(
				<ScrollArea viewportClassName="custom-vp" />,
			);
			expect(container.querySelector(".ds-scroll-viewport")).toHaveClass(
				"ds-scroll-viewport",
				"custom-vp",
			);
		});
	});

	describe("scrollbars", () => {
		it("mounts without error (Radix only renders scrollbars on overflow)", () => {
			// Radix ScrollArea only renders scrollbar DOM nodes when the content
			// overflows, which never happens in jsdom (no layout computation).
			// Verify the root renders cleanly.
			expect(() =>
				render(
					<ScrollArea>
						<div>Content</div>
					</ScrollArea>,
				),
			).not.toThrow();
		});
	});

	describe("children", () => {
		it("renders children inside the viewport", () => {
			render(
				<ScrollArea>
					<p>Scrollable content</p>
				</ScrollArea>,
			);
			expect(screen.getByText("Scrollable content")).toBeInTheDocument();
		});
	});

	describe("className", () => {
		it("merges custom className on the root", () => {
			const { container } = render(<ScrollArea className="extra" />);
			expect(container.firstChild).toHaveClass("ds-scroll-root", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the root element", () => {
			const ref = React.createRef<HTMLDivElement>();
			const { container } = render(<ScrollArea ref={ref} />);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(container.firstChild);
		});
	});
});
