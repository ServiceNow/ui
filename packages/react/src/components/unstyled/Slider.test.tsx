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

		// The thumb carries role="slider", so the root's name has to reach it or
		// assistive tech only ever hears the "Value 1" placeholder.
		it("gives a single thumb the root's aria-label", () => {
			render(<Slider aria-label="Age in days" />);
			expect(screen.getByRole("slider")).toHaveAccessibleName("Age in days");
		});

		it("gives a single thumb the root's aria-labelledby", () => {
			render(
				<>
					<span id="mood-label">Mood</span>
					<Slider aria-labelledby="mood-label" />
				</>,
			);
			const thumb = screen.getByRole("slider");
			expect(thumb).toHaveAttribute("aria-labelledby", "mood-label");
			expect(thumb).not.toHaveAttribute("aria-label");
			expect(thumb).toHaveAccessibleName("Mood");
		});

		it("names each end of a range from thumbLabels", () => {
			render(
				<Slider
					defaultValue={[25, 75]}
					thumbLabels={["Minimum age", "Maximum age"]}
				/>,
			);
			const [t1, t2] = screen.getAllByRole("slider");
			expect(t1).toHaveAccessibleName("Minimum age");
			expect(t2).toHaveAccessibleName("Maximum age");
		});

		it("falls back to the placeholder for thumbs thumbLabels omits", () => {
			render(<Slider defaultValue={[25, 75]} thumbLabels={["Minimum age"]} />);
			const [t1, t2] = screen.getAllByRole("slider");
			expect(t1).toHaveAccessibleName("Minimum age");
			expect(t2).toHaveAccessibleName("Value 2");
		});

		it("prefers thumbLabels over the root's aria-label", () => {
			render(<Slider aria-label="Age in days" thumbLabels={["Exact age"]} />);
			expect(screen.getByRole("slider")).toHaveAccessibleName("Exact age");
		});

		// A range's two thumbs would otherwise share one name and be
		// indistinguishable, so the positional placeholders stand.
		it("keeps positional placeholders on a range given only a root aria-label", () => {
			render(<Slider defaultValue={[25, 75]} aria-label="Age in days" />);
			const [t1, t2] = screen.getAllByRole("slider");
			expect(t1).toHaveAccessibleName("Value 1");
			expect(t2).toHaveAccessibleName("Value 2");
		});

		it("still applies aria-label to the root", () => {
			const { container } = render(<Slider aria-label="Age in days" />);
			expect(container.firstChild).toHaveAttribute("aria-label", "Age in days");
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
