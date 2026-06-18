import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it } from "vitest";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "./ContextMenu";

function OpenContextMenu({ children }: { children: React.ReactNode }) {
	return (
		<ContextMenu open onOpenChange={() => {}}>
			<ContextMenuTrigger>Right-click me</ContextMenuTrigger>
			<ContextMenuContent>{children}</ContextMenuContent>
		</ContextMenu>
	);
}

describe("ContextMenuContent", () => {
	describe("classes", () => {
		it("applies ds-panel and ds-menu-content when open", () => {
			render(
				<OpenContextMenu>
					<ContextMenuItem>Action</ContextMenuItem>
				</OpenContextMenu>,
			);
			expect(document.querySelector(".ds-menu-content")).toHaveClass(
				"ds-panel",
				"ds-menu-content",
			);
		});
	});

	describe("interaction", () => {
		it("opens on right-click of the trigger area", async () => {
			render(
				<ContextMenu>
					<ContextMenuTrigger data-testid="trigger">
						Right-click area
					</ContextMenuTrigger>
					<ContextMenuContent>
						<ContextMenuItem>Action</ContextMenuItem>
					</ContextMenuContent>
				</ContextMenu>,
			);
			expect(document.querySelector(".ds-menu-content")).toBeNull();
			await userEvent.pointer({
				keys: "[MouseRight]",
				target: screen.getByTestId("trigger"),
			});
			expect(document.querySelector(".ds-menu-content")).toBeInTheDocument();
		});
	});
});

describe("ContextMenuItem", () => {
	describe("classes", () => {
		it("applies ds-menu-item", () => {
			render(
				<OpenContextMenu>
					<ContextMenuItem data-testid="item">Action</ContextMenuItem>
				</OpenContextMenu>,
			);
			expect(screen.getByTestId("item")).toHaveClass("ds-menu-item");
		});

		it("merges custom className", () => {
			render(
				<OpenContextMenu>
					<ContextMenuItem data-testid="item" className="extra">
						Action
					</ContextMenuItem>
				</OpenContextMenu>,
			);
			expect(screen.getByTestId("item")).toHaveClass("ds-menu-item", "extra");
		});
	});

	describe("shortcut", () => {
		it("renders no shortcut span when omitted", () => {
			render(
				<OpenContextMenu>
					<ContextMenuItem data-testid="item">Action</ContextMenuItem>
				</OpenContextMenu>,
			);
			expect(
				screen.getByTestId("item").querySelector(".ds-menu-item__shortcut"),
			).toBeNull();
		});

		it("renders shortcut span when provided", () => {
			render(
				<OpenContextMenu>
					<ContextMenuItem data-testid="item" shortcut="⌘C">
						Copy
					</ContextMenuItem>
				</OpenContextMenu>,
			);
			const shortcut = screen
				.getByTestId("item")
				.querySelector(".ds-menu-item__shortcut");
			expect(shortcut).toBeInTheDocument();
			expect(shortcut?.textContent).toBe("⌘C");
		});
	});

	describe("variant", () => {
		it("does not set data-variant for default variant", () => {
			render(
				<OpenContextMenu>
					<ContextMenuItem data-testid="item">Action</ContextMenuItem>
				</OpenContextMenu>,
			);
			expect(screen.getByTestId("item")).not.toHaveAttribute("data-variant");
		});

		it("sets data-variant=danger for danger variant", () => {
			render(
				<OpenContextMenu>
					<ContextMenuItem data-testid="item" variant="danger">
						Delete
					</ContextMenuItem>
				</OpenContextMenu>,
			);
			expect(screen.getByTestId("item")).toHaveAttribute(
				"data-variant",
				"danger",
			);
		});
	});

	describe("ref", () => {
		it("forwards ref to the item element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<OpenContextMenu>
					<ContextMenuItem ref={ref} data-testid="item">
						Action
					</ContextMenuItem>
				</OpenContextMenu>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByTestId("item"));
		});
	});
});

describe("ContextMenuCheckboxItem", () => {
	it("applies ds-menu-checkbox-item", () => {
		render(
			<OpenContextMenu>
				<ContextMenuCheckboxItem data-testid="item" checked>
					Bookmarks
				</ContextMenuCheckboxItem>
			</OpenContextMenu>,
		);
		expect(screen.getByTestId("item")).toHaveClass("ds-menu-checkbox-item");
	});

	it("renders an indicator", () => {
		render(
			<OpenContextMenu>
				<ContextMenuCheckboxItem data-testid="item" checked>
					Bookmarks
				</ContextMenuCheckboxItem>
			</OpenContextMenu>,
		);
		expect(
			screen.getByTestId("item").querySelector(".ds-menu-item__indicator"),
		).toBeInTheDocument();
	});
});

describe("ContextMenuRadioItem", () => {
	it("applies ds-menu-radio-item", () => {
		render(
			<OpenContextMenu>
				<ContextMenuRadioGroup value="a">
					<ContextMenuRadioItem value="a" data-testid="item">
						Option A
					</ContextMenuRadioItem>
				</ContextMenuRadioGroup>
			</OpenContextMenu>,
		);
		expect(screen.getByTestId("item")).toHaveClass("ds-menu-radio-item");
	});
});

describe("ContextMenuLabel", () => {
	it("applies ds-menu-label", () => {
		render(
			<OpenContextMenu>
				<ContextMenuLabel data-testid="label">Section</ContextMenuLabel>
			</OpenContextMenu>,
		);
		expect(screen.getByTestId("label")).toHaveClass("ds-menu-label");
	});
});

describe("ContextMenuSeparator", () => {
	it("applies ds-menu-separator", () => {
		render(
			<OpenContextMenu>
				<ContextMenuSeparator data-testid="sep" />
			</OpenContextMenu>,
		);
		expect(screen.getByTestId("sep")).toHaveClass("ds-menu-separator");
	});
});

describe("ContextMenuSubTrigger", () => {
	// SubTrigger must be inside ContextMenuSub
	function OpenContextMenuWithSub() {
		return (
			<ContextMenu open onOpenChange={() => {}}>
				<ContextMenuTrigger>Right-click</ContextMenuTrigger>
				<ContextMenuContent>
					<ContextMenuSub>
						<ContextMenuSubTrigger data-testid="sub">
							More
						</ContextMenuSubTrigger>
						<ContextMenuSubContent>
							<ContextMenuItem>Sub Action</ContextMenuItem>
						</ContextMenuSubContent>
					</ContextMenuSub>
				</ContextMenuContent>
			</ContextMenu>
		);
	}

	it("applies ds-menu-subtrigger", () => {
		render(<OpenContextMenuWithSub />);
		expect(screen.getByTestId("sub")).toHaveClass("ds-menu-subtrigger");
	});

	it("renders a chevron icon", () => {
		render(<OpenContextMenuWithSub />);
		expect(
			screen.getByTestId("sub").querySelector(".ds-menu-subtrigger__chevron"),
		).toBeInTheDocument();
	});
});
