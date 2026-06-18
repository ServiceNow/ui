import { render } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { Progress } from "./Progress";

describe("Progress", () => {
	describe("base class", () => {
		it("always applies ds-progress", () => {
			const { container } = render(<Progress />);
			expect(container.firstChild).toHaveClass("ds-progress");
		});
	});

	describe("tone", () => {
		it("does not apply a modifier class for the default accent tone", () => {
			const { container } = render(<Progress />);
			expect(container.firstChild).not.toHaveClass("ds-progress--accent");
		});

		it.each([
			"positive",
			"caution",
			"negative",
		] as const)("applies ds-progress--%s class", (tone) => {
			const { container } = render(<Progress tone={tone} />);
			expect(container.firstChild).toHaveClass(`ds-progress--${tone}`);
		});
	});

	describe("value clamping and indicator transform", () => {
		function getTransform(container: HTMLElement) {
			const indicator = container.querySelector(
				".ds-progress__indicator",
			) as HTMLElement;
			return indicator.style.transform;
		}

		it("positions indicator at 0% for default value (0)", () => {
			const { container } = render(<Progress />);
			expect(getTransform(container)).toBe("translateX(-100%)");
		});

		it("positions indicator at 50% for value=50", () => {
			const { container } = render(<Progress value={50} />);
			expect(getTransform(container)).toBe("translateX(-50%)");
		});

		it("positions indicator at 100% for value=100", () => {
			const { container } = render(<Progress value={100} />);
			expect(getTransform(container)).toBe("translateX(-0%)");
		});

		it("clamps value below 0 to 0", () => {
			const { container } = render(<Progress value={-10} />);
			expect(getTransform(container)).toBe("translateX(-100%)");
		});

		it("clamps value above max to max", () => {
			const { container } = render(<Progress value={200} max={100} />);
			expect(getTransform(container)).toBe("translateX(-0%)");
		});

		it("handles null value (indeterminate) by treating progress as 0", () => {
			const { container } = render(<Progress value={null} />);
			expect(getTransform(container)).toBe("translateX(-100%)");
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			const { container } = render(<Progress className="extra" />);
			expect(container.firstChild).toHaveClass("ds-progress", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the root element", () => {
			const ref = React.createRef<HTMLDivElement>();
			const { container } = render(<Progress ref={ref} />);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(container.firstChild);
		});
	});
});
