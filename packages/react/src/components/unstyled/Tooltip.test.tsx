import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "./Tooltip";

function OpenTooltip({
	hideArrow,
	className,
	children = "Tip text",
}: {
	hideArrow?: boolean;
	className?: string;
	children?: React.ReactNode;
} = {}) {
	return (
		<TooltipProvider>
			<Tooltip open>
				<TooltipTrigger>Hover me</TooltipTrigger>
				<TooltipContent hideArrow={hideArrow} className={className}>
					{children}
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

describe("TooltipContent", () => {
	// Radix Tooltip renders a hidden <span role="tooltip"> for screen readers
	// separately from the visual content div. Use the class selector to target
	// the actual content element.
	function getContent() {
		return document.querySelector(".ds-tooltip-content") as HTMLElement;
	}

	describe("classes", () => {
		it("applies ds-panel and ds-tooltip-content", () => {
			render(<OpenTooltip />);
			expect(getContent()).toHaveClass("ds-panel", "ds-tooltip-content");
		});

		it("merges custom className", () => {
			render(<OpenTooltip className="extra" />);
			expect(getContent()).toHaveClass("ds-tooltip-content", "extra");
		});
	});

	describe("children", () => {
		it("renders tooltip content text", () => {
			render(<OpenTooltip>Save changes</OpenTooltip>);
			// Radix duplicates the text into a hidden a11y span; query the
			// visual content element directly to avoid multiple-match error.
			expect(getContent()).toHaveTextContent("Save changes");
		});
	});

	describe("arrow", () => {
		it("renders an arrow by default", () => {
			render(<OpenTooltip />);
			expect(
				getContent().querySelector(".ds-tooltip-arrow"),
			).toBeInTheDocument();
		});

		it("renders arrow when hideArrow is false", () => {
			render(<OpenTooltip hideArrow={false} />);
			expect(
				getContent().querySelector(".ds-tooltip-arrow"),
			).toBeInTheDocument();
		});

		it("hides arrow when hideArrow is set", () => {
			render(<OpenTooltip hideArrow />);
			expect(getContent().querySelector(".ds-tooltip-arrow")).toBeNull();
		});
	});

	describe("ref", () => {
		it("forwards ref to the tooltip content element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<TooltipProvider>
					<Tooltip open>
						<TooltipTrigger>Hover me</TooltipTrigger>
						<TooltipContent ref={ref}>Tip</TooltipContent>
					</Tooltip>
				</TooltipProvider>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(getContent());
		});
	});
});

describe("Tooltip without a TooltipProvider", () => {
	it("renders instead of throwing", () => {
		render(
			<Tooltip open>
				<TooltipTrigger>Hover me</TooltipTrigger>
				<TooltipContent>No provider</TooltipContent>
			</Tooltip>,
		);
		expect(screen.getByRole("tooltip")).toHaveTextContent("No provider");
	});
});
