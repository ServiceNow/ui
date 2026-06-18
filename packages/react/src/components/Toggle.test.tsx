import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./Toggle";

describe("Toggle", () => {
	describe("base class", () => {
		it("always applies ds-toggle", () => {
			render(<Toggle>B</Toggle>);
			expect(screen.getByRole("button")).toHaveClass("ds-toggle");
		});
	});

	describe("pressed state", () => {
		it("is unpressed by default", () => {
			render(<Toggle>B</Toggle>);
			expect(screen.getByRole("button")).toHaveAttribute("data-state", "off");
		});

		it("reflects pressed state when defaultPressed is true", () => {
			render(<Toggle defaultPressed>B</Toggle>);
			expect(screen.getByRole("button")).toHaveAttribute("data-state", "on");
		});

		it("toggles on click", async () => {
			const onPressedChange = vi.fn();
			render(<Toggle onPressedChange={onPressedChange}>B</Toggle>);
			await userEvent.click(screen.getByRole("button"));
			expect(onPressedChange).toHaveBeenCalledWith(true);
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(<Toggle className="extra">B</Toggle>);
			expect(screen.getByRole("button")).toHaveClass("ds-toggle", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the button element", () => {
			const ref = React.createRef<HTMLButtonElement>();
			render(<Toggle ref={ref}>B</Toggle>);
			expect(ref.current).toBeInstanceOf(HTMLButtonElement);
			expect(ref.current).toBe(screen.getByRole("button"));
		});
	});
});

describe("ToggleGroup", () => {
	describe("base class", () => {
		it("always applies ds-toggle-group", () => {
			render(
				<ToggleGroup type="single" data-testid="group">
					<ToggleGroupItem value="a">A</ToggleGroupItem>
				</ToggleGroup>,
			);
			expect(screen.getByTestId("group")).toHaveClass("ds-toggle-group");
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(
				<ToggleGroup type="single" data-testid="group" className="extra">
					<ToggleGroupItem value="a">A</ToggleGroupItem>
				</ToggleGroup>,
			);
			expect(screen.getByTestId("group")).toHaveClass(
				"ds-toggle-group",
				"extra",
			);
		});
	});

	describe("ref", () => {
		it("forwards ref to the group element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(
				<ToggleGroup type="single" ref={ref} data-testid="group">
					<ToggleGroupItem value="a">A</ToggleGroupItem>
				</ToggleGroup>,
			);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByTestId("group"));
		});
	});
});

describe("ToggleGroupItem", () => {
	describe("base class", () => {
		it("always applies ds-toggle", () => {
			render(
				<ToggleGroup type="single">
					<ToggleGroupItem value="a" data-testid="item">
						A
					</ToggleGroupItem>
				</ToggleGroup>,
			);
			expect(screen.getByTestId("item")).toHaveClass("ds-toggle");
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(
				<ToggleGroup type="single">
					<ToggleGroupItem value="a" data-testid="item" className="extra">
						A
					</ToggleGroupItem>
				</ToggleGroup>,
			);
			expect(screen.getByTestId("item")).toHaveClass("ds-toggle", "extra");
		});
	});

	describe("selection", () => {
		it("reflects active state when its value is the group value", () => {
			render(
				<ToggleGroup type="single" defaultValue="a">
					<ToggleGroupItem value="a" data-testid="item-a">
						A
					</ToggleGroupItem>
					<ToggleGroupItem value="b" data-testid="item-b">
						B
					</ToggleGroupItem>
				</ToggleGroup>,
			);
			expect(screen.getByTestId("item-a")).toHaveAttribute("data-state", "on");
			expect(screen.getByTestId("item-b")).toHaveAttribute("data-state", "off");
		});
	});

	describe("ref", () => {
		it("forwards ref to the button element", () => {
			const ref = React.createRef<HTMLButtonElement>();
			render(
				<ToggleGroup type="single">
					<ToggleGroupItem value="a" ref={ref} data-testid="item">
						A
					</ToggleGroupItem>
				</ToggleGroup>,
			);
			expect(ref.current).toBeInstanceOf(HTMLButtonElement);
			expect(ref.current).toBe(screen.getByTestId("item"));
		});
	});
});
