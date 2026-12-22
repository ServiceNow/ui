import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it } from "vitest";
import {
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverFooter,
	PopoverHeader,
	PopoverTrigger,
} from "./Popover";

function OpenPopover({
	hideArrow,
	className,
	children = "Pop content",
}: {
	hideArrow?: boolean;
	className?: string;
	children?: React.ReactNode;
} = {}) {
	return (
		<Popover open>
			<PopoverTrigger>Open</PopoverTrigger>
			<PopoverContent hideArrow={hideArrow} className={className}>
				{children}
			</PopoverContent>
		</Popover>
	);
}

describe("PopoverContent", () => {
	describe("classes", () => {
		it("applies ds-panel and ds-popover-content", () => {
			render(<OpenPopover />);
			expect(screen.getByRole("dialog")).toHaveClass(
				"ds-panel",
				"ds-popover-content",
			);
		});

		it("merges custom className", () => {
			render(<OpenPopover className="extra" />);
			expect(screen.getByRole("dialog")).toHaveClass(
				"ds-popover-content",
				"extra",
			);
		});
	});

	describe("children", () => {
		it("renders popover content", () => {
			render(<OpenPopover>Hello popover</OpenPopover>);
			expect(screen.getByText("Hello popover")).toBeInTheDocument();
		});
	});

	describe("arrow", () => {
		it("renders an arrow by default", () => {
			render(<OpenPopover />);
			expect(
				screen.getByRole("dialog").querySelector(".ds-popper-arrow"),
			).toBeInTheDocument();
		});

		it("renders arrow when hideArrow is false", () => {
			render(<OpenPopover hideArrow={false} />);
			expect(
				screen.getByRole("dialog").querySelector(".ds-popper-arrow"),
			).toBeInTheDocument();
		});

		it("hides arrow when hideArrow is set", () => {
			render(<OpenPopover hideArrow />);
			expect(
				screen.getByRole("dialog").querySelector(".ds-popper-arrow"),
			).toBeNull();
		});
	});

	describe("interaction", () => {
		it("opens when trigger is clicked", async () => {
			render(
				<Popover>
					<PopoverTrigger>Open</PopoverTrigger>
					<PopoverContent>Content</PopoverContent>
				</Popover>,
			);
			expect(screen.queryByRole("dialog")).toBeNull();
			await userEvent.click(screen.getByRole("button", { name: "Open" }));
			expect(screen.getByRole("dialog")).toBeInTheDocument();
		});

		it("closes when PopoverClose is clicked", async () => {
			render(
				<Popover>
					<PopoverTrigger>Open</PopoverTrigger>
					<PopoverContent>
						<PopoverClose>Close</PopoverClose>
					</PopoverContent>
				</Popover>,
			);
			await userEvent.click(screen.getByRole("button", { name: "Open" }));
			expect(screen.getByRole("dialog")).toBeInTheDocument();
			await userEvent.click(screen.getByRole("button", { name: "Close" }));
			expect(screen.queryByRole("dialog")).toBeNull();
		});
	});

	describe("ref", () => {
		it("forwards ref to the popover content element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<Popover open>
					<PopoverContent ref={ref}>Content</PopoverContent>
				</Popover>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByRole("dialog"));
		});
	});
});

describe("PopoverHeader", () => {
	it("applies ds-popover-header and merges className", () => {
		render(
			<OpenPopover>
				<PopoverHeader data-testid="header" className="extra">
					Filters
				</PopoverHeader>
			</OpenPopover>,
		);
		expect(screen.getByTestId("header")).toHaveClass(
			"ds-popover-header",
			"extra",
		);
	});
});

describe("PopoverFooter", () => {
	it("applies ds-popover-footer and merges className", () => {
		render(
			<OpenPopover>
				<PopoverFooter data-testid="footer" className="extra">
					<button type="button">Apply</button>
				</PopoverFooter>
			</OpenPopover>,
		);
		expect(screen.getByTestId("footer")).toHaveClass(
			"ds-popover-footer",
			"extra",
		);
	});
});
