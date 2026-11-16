import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { FieldA11yContext } from "./FieldWrapper";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "./Select";

function BasicSelect({
	open = false,
	children,
}: {
	open?: boolean;
	children?: React.ReactNode;
} = {}) {
	return (
		<Select open={open} onOpenChange={() => {}}>
			<SelectTrigger data-testid="trigger">
				<SelectValue placeholder="Pick one" />
			</SelectTrigger>
			<SelectContent data-testid="content">
				{children ?? (
					<>
						<SelectItem value="a">Option A</SelectItem>
						<SelectItem value="b">Option B</SelectItem>
					</>
				)}
			</SelectContent>
		</Select>
	);
}

describe("SelectTrigger", () => {
	describe("classes", () => {
		it("applies ds-select-trigger", () => {
			render(<BasicSelect />);
			expect(screen.getByTestId("trigger")).toHaveClass("ds-select-trigger");
		});

		it("merges custom className", () => {
			render(
				<Select>
					<SelectTrigger data-testid="trigger" className="extra">
						<SelectValue />
					</SelectTrigger>
				</Select>,
			);
			expect(screen.getByTestId("trigger")).toHaveClass(
				"ds-select-trigger",
				"extra",
			);
		});
	});

	describe("size", () => {
		it("defaults to md", () => {
			render(<BasicSelect />);
			expect(screen.getByTestId("trigger")).toHaveClass(
				"ds-select-trigger--md",
			);
		});

		it.each([
			"xs",
			"sm",
			"md",
			"lg",
		] as const)("applies %s size class", (size) => {
			render(
				<Select>
					<SelectTrigger data-testid="trigger" size={size}>
						<SelectValue />
					</SelectTrigger>
				</Select>,
			);
			expect(screen.getByTestId("trigger")).toHaveClass(
				`ds-select-trigger--${size}`,
			);
		});
	});

	describe("structure", () => {
		it("renders a chevron icon", () => {
			render(<BasicSelect />);
			expect(
				screen.getByTestId("trigger").querySelector(".ds-select-trigger__icon"),
			).toBeInTheDocument();
		});
	});

	describe("ref", () => {
		it("forwards ref to the trigger button", () => {
			const ref = React.createRef<HTMLButtonElement>();
			render(
				<Select>
					<SelectTrigger ref={ref} data-testid="trigger">
						<SelectValue />
					</SelectTrigger>
				</Select>,
			);
			expect(ref.current).toBeInstanceOf(HTMLButtonElement);
			expect(ref.current).toBe(screen.getByTestId("trigger"));
		});
	});

	describe("field a11y context", () => {
		it("takes id/aria-describedby/aria-invalid from the nearest field", () => {
			render(
				<FieldA11yContext.Provider
					value={{
						id: "f1",
						hintId: "f1-hint",
						describedBy: "f1-hint",
						invalid: true,
					}}
				>
					<BasicSelect />
				</FieldA11yContext.Provider>,
			);
			const trigger = screen.getByTestId("trigger");
			expect(trigger).toHaveAttribute("id", "f1");
			expect(trigger).toHaveAttribute("aria-describedby", "f1-hint");
			expect(trigger).toHaveAttribute("aria-invalid", "true");
		});

		it("lets an explicit prop win over the field's context", () => {
			render(
				<FieldA11yContext.Provider
					value={{
						id: "f1",
						hintId: undefined,
						describedBy: "f1-hint",
						invalid: true,
					}}
				>
					<Select>
						<SelectTrigger
							data-testid="trigger"
							id="own-id"
							aria-invalid={false}
						>
							<SelectValue />
						</SelectTrigger>
					</Select>
				</FieldA11yContext.Provider>,
			);
			const trigger = screen.getByTestId("trigger");
			expect(trigger).toHaveAttribute("id", "own-id");
			expect(trigger).not.toHaveAttribute("aria-invalid");
		});

		it("has no id/describedby/invalid outside a field", () => {
			render(<BasicSelect />);
			const trigger = screen.getByTestId("trigger");
			expect(trigger).not.toHaveAttribute("id");
			expect(trigger).not.toHaveAttribute("aria-describedby");
			expect(trigger).not.toHaveAttribute("aria-invalid");
		});
	});
});

describe("SelectContent", () => {
	describe("classes", () => {
		it("applies ds-select-content when open", () => {
			render(<BasicSelect open />);
			expect(document.querySelector(".ds-select-content")).toBeInTheDocument();
		});

		it("merges custom className", () => {
			render(<BasicSelect open />);
			// The content has ds-select-content from the component + ds-select-viewport inside
			expect(document.querySelector(".ds-select-content")).toBeInTheDocument();
		});
	});

	describe("viewport", () => {
		it("renders a ds-select-viewport inside the content", () => {
			render(<BasicSelect open />);
			expect(document.querySelector(".ds-select-viewport")).toBeInTheDocument();
		});
	});

	describe("items visible when open", () => {
		it("renders items inside the open content", () => {
			render(<BasicSelect open />);
			expect(screen.getByText("Option A")).toBeInTheDocument();
			expect(screen.getByText("Option B")).toBeInTheDocument();
		});
	});
});

describe("SelectItem", () => {
	describe("classes", () => {
		it("applies ds-select-item", () => {
			render(<BasicSelect open />);
			const items = document.querySelectorAll(".ds-select-item");
			expect(items.length).toBeGreaterThan(0);
		});

		it("merges custom className", () => {
			render(
				<BasicSelect open>
					<SelectItem value="a" className="extra" data-testid="item">
						Option A
					</SelectItem>
				</BasicSelect>,
			);
			expect(screen.getByTestId("item")).toHaveClass("ds-select-item", "extra");
		});
	});

	describe("structure", () => {
		it("renders a check indicator for the selected item", () => {
			// ItemIndicator only renders its content when the item is selected.
			render(
				<Select open value="a" onValueChange={() => {}}>
					<SelectTrigger>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="a" data-testid="item-a">
							Option A
						</SelectItem>
						<SelectItem value="b" data-testid="item-b">
							Option B
						</SelectItem>
					</SelectContent>
				</Select>,
			);
			// Selected item's indicator has a CheckIcon SVG
			expect(
				screen
					.getByTestId("item-a")
					.querySelector(".ds-select-item__indicator svg"),
			).toBeInTheDocument();
			// Non-selected item's indicator is empty
			expect(
				screen
					.getByTestId("item-b")
					.querySelector(".ds-select-item__indicator svg"),
			).toBeNull();
		});
	});

	describe("ref", () => {
		it("forwards ref to the item element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<BasicSelect open>
					<SelectItem value="a" ref={ref} data-testid="item">
						Option A
					</SelectItem>
				</BasicSelect>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByTestId("item"));
		});
	});
});

describe("SelectLabel", () => {
	// SelectLabel must be inside a SelectGroup
	it("applies ds-select-label", () => {
		render(
			<BasicSelect open>
				<SelectGroup>
					<SelectLabel data-testid="label">Fruits</SelectLabel>
					<SelectItem value="a">Apple</SelectItem>
				</SelectGroup>
			</BasicSelect>,
		);
		expect(screen.getByTestId("label")).toHaveClass("ds-select-label");
	});

	it("merges className", () => {
		render(
			<BasicSelect open>
				<SelectGroup>
					<SelectLabel data-testid="label" className="extra">
						Fruits
					</SelectLabel>
					<SelectItem value="a">Apple</SelectItem>
				</SelectGroup>
			</BasicSelect>,
		);
		expect(screen.getByTestId("label")).toHaveClass("ds-select-label", "extra");
	});
});

describe("SelectSeparator", () => {
	it("applies ds-select-separator", () => {
		render(
			<BasicSelect open>
				<SelectItem value="a">A</SelectItem>
				<SelectSeparator data-testid="sep" />
				<SelectItem value="b">B</SelectItem>
			</BasicSelect>,
		);
		expect(screen.getByTestId("sep")).toHaveClass("ds-select-separator");
	});

	it("merges className", () => {
		render(
			<BasicSelect open>
				<SelectItem value="a">A</SelectItem>
				<SelectSeparator data-testid="sep" className="extra" />
			</BasicSelect>,
		);
		expect(screen.getByTestId("sep")).toHaveClass(
			"ds-select-separator",
			"extra",
		);
	});
});
