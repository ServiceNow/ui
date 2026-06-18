import { render, screen } from "@testing-library/react";
import React from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { Slider } from "./Slider";

// Radix Slider uses @radix-ui/react-use-size which calls ResizeObserver.
// jsdom doesn't implement it, so we provide a no-op stub.
beforeAll(() => {
	globalThis.ResizeObserver = class ResizeObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	} as unknown as typeof ResizeObserver;
});

describe("Slider", () => {
	describe("base class", () => {
		it("always applies ds-slider to root", () => {
			const { container } = render(<Slider />);
			expect(container.firstChild).toHaveClass("ds-slider");
		});
	});

	describe("thumb count from values", () => {
		it("renders one thumb when no value or defaultValue is provided (defaults to [50])", () => {
			render(<Slider />);
			const thumbs = screen.getAllByRole("slider");
			expect(thumbs).toHaveLength(1);
		});

		it("renders the correct number of thumbs from defaultValue", () => {
			render(<Slider defaultValue={[25, 75]} />);
			const thumbs = screen.getAllByRole("slider");
			expect(thumbs).toHaveLength(2);
		});

		it("renders the correct number of thumbs from value (controlled)", () => {
			render(<Slider value={[30]} />);
			const thumbs = screen.getAllByRole("slider");
			expect(thumbs).toHaveLength(1);
		});

		it("prefers value over defaultValue when both are supplied", () => {
			render(<Slider value={[10, 20, 30]} defaultValue={[50]} />);
			const thumbs = screen.getAllByRole("slider");
			expect(thumbs).toHaveLength(3);
		});
	});

	describe("thumb aria-labels", () => {
		it("labels single thumb as Value 1", () => {
			render(<Slider />);
			expect(screen.getByRole("slider")).toHaveAttribute(
				"aria-label",
				"Value 1",
			);
		});

		it("labels multiple thumbs sequentially", () => {
			render(<Slider defaultValue={[10, 90]} />);
			const [t1, t2] = screen.getAllByRole("slider");
			expect(t1).toHaveAttribute("aria-label", "Value 1");
			expect(t2).toHaveAttribute("aria-label", "Value 2");
		});
	});

	describe("className", () => {
		it("merges custom className on root", () => {
			const { container } = render(<Slider className="extra" />);
			expect(container.firstChild).toHaveClass("ds-slider", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the root span element", () => {
			const ref = React.createRef<HTMLSpanElement>();
			const { container } = render(<Slider ref={ref} />);
			expect(ref.current).toBeInstanceOf(HTMLSpanElement);
			expect(ref.current).toBe(container.firstChild);
		});
	});
});
