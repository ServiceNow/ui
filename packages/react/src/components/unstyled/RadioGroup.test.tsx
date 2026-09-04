import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { RadioGroup, RadioGroupItem } from "./RadioGroup";

describe("RadioGroup", () => {
	describe("base class", () => {
		it("always applies ds-radio-group", () => {
			render(<RadioGroup data-testid="group" />);
			expect(screen.getByTestId("group")).toHaveClass("ds-radio-group");
		});
	});

	describe("orientation", () => {
		it("defaults to vertical (no horizontal modifier)", () => {
			render(<RadioGroup data-testid="group" />);
			expect(screen.getByTestId("group")).not.toHaveClass(
				"ds-radio-group--horizontal",
			);
		});

		it("applies horizontal modifier when orientation is horizontal", () => {
			render(<RadioGroup data-testid="group" orientation="horizontal" />);
			expect(screen.getByTestId("group")).toHaveClass(
				"ds-radio-group--horizontal",
			);
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(<RadioGroup data-testid="group" className="extra" />);
			expect(screen.getByTestId("group")).toHaveClass(
				"ds-radio-group",
				"extra",
			);
		});
	});

	describe("ref", () => {
		it("forwards ref to the group element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(<RadioGroup ref={ref} data-testid="group" />);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByTestId("group"));
		});
	});
});

describe("RadioGroupItem", () => {
	describe("base class", () => {
		it("always applies ds-radio", () => {
			render(
				<RadioGroup>
					<RadioGroupItem value="a" />
				</RadioGroup>,
			);
			expect(screen.getByRole("radio")).toHaveClass("ds-radio");
		});
	});

	describe("no label", () => {
		it("renders bare radio without a wrapper label", () => {
			const { container } = render(
				<RadioGroup>
					<RadioGroupItem value="a" />
				</RadioGroup>,
			);
			expect(container.querySelector(".ds-radio-row")).toBeNull();
		});
	});

	describe("with label", () => {
		it("wraps radio in a label with ds-radio-row", () => {
			render(
				<RadioGroup>
					<RadioGroupItem value="a" label="Option A" />
				</RadioGroup>,
			);
			const row = screen.getByText("Option A").closest("label");
			expect(row).toHaveClass("ds-radio-row");
		});

		it("associates label with radio via id", () => {
			render(
				<RadioGroup>
					<RadioGroupItem value="a" id="radio-a" label="Option A" />
				</RadioGroup>,
			);
			const label = screen.getByText("Option A").closest("label");
			expect(label).toHaveAttribute("for", "radio-a");
		});

		it("sets data-disabled on the wrapper when disabled", () => {
			render(
				<RadioGroup>
					<RadioGroupItem value="a" label="Option A" disabled />
				</RadioGroup>,
			);
			const label = screen.getByText("Option A").closest("label");
			expect(label).toHaveAttribute("data-disabled");
		});

		it("does not set data-disabled when not disabled", () => {
			render(
				<RadioGroup>
					<RadioGroupItem value="a" label="Option A" />
				</RadioGroup>,
			);
			const label = screen.getByText("Option A").closest("label");
			expect(label).not.toHaveAttribute("data-disabled");
		});
	});

	describe("className", () => {
		it("merges custom className on the radio control", () => {
			render(
				<RadioGroup>
					<RadioGroupItem value="a" className="extra" />
				</RadioGroup>,
			);
			expect(screen.getByRole("radio")).toHaveClass("ds-radio", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the radio button element", () => {
			const ref = React.createRef<HTMLButtonElement>();
			render(
				<RadioGroup>
					<RadioGroupItem value="a" ref={ref} />
				</RadioGroup>,
			);
			expect(ref.current).toBeInstanceOf(HTMLButtonElement);
			expect(ref.current).toBe(screen.getByRole("radio"));
		});
	});
});
