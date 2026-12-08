import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./HoverCard";

function OpenHoverCard({
	hideArrow,
	className,
	children = "Card content",
}: {
	hideArrow?: boolean;
	className?: string;
	children?: React.ReactNode;
} = {}) {
	return (
		<HoverCard open>
			<HoverCardTrigger>Hover me</HoverCardTrigger>
			<HoverCardContent hideArrow={hideArrow} className={className}>
				{children}
			</HoverCardContent>
		</HoverCard>
	);
}

describe("HoverCardContent", () => {
	describe("classes", () => {
		it("applies ds-panel and ds-hovercard-content", () => {
			render(<OpenHoverCard />);
			// HoverCard content has no ARIA role by default; query by class
			expect(document.querySelector(".ds-hovercard-content")).toHaveClass(
				"ds-panel",
				"ds-hovercard-content",
			);
		});

		it("merges custom className", () => {
			render(<OpenHoverCard className="extra" />);
			expect(document.querySelector(".ds-hovercard-content")).toHaveClass(
				"ds-hovercard-content",
				"extra",
			);
		});
	});

	describe("children", () => {
		it("renders hover card content", () => {
			render(<OpenHoverCard>User profile</OpenHoverCard>);
			expect(screen.getByText("User profile")).toBeInTheDocument();
		});
	});

	describe("arrow", () => {
		it("renders an arrow by default", () => {
			render(<OpenHoverCard />);
			expect(
				document.querySelector(".ds-hovercard-content .ds-popper-arrow"),
			).toBeInTheDocument();
		});

		it("renders arrow when hideArrow is false", () => {
			render(<OpenHoverCard hideArrow={false} />);
			expect(
				document.querySelector(".ds-hovercard-content .ds-popper-arrow"),
			).toBeInTheDocument();
		});

		it("hides arrow when hideArrow is set", () => {
			render(<OpenHoverCard hideArrow />);
			expect(
				document.querySelector(".ds-hovercard-content .ds-popper-arrow"),
			).toBeNull();
		});
	});

	describe("ref", () => {
		it("forwards ref to the hover card content element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<HoverCard open>
					<HoverCardTrigger>Hover me</HoverCardTrigger>
					<HoverCardContent ref={ref}>Content</HoverCardContent>
				</HoverCard>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(document.querySelector(".ds-hovercard-content"));
		});
	});
});
