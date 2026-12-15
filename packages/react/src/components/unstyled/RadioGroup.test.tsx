import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";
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

	describe("keyboard", () => {
		it("checks the item an arrow key moves to, even on a quick press", async () => {
			const onValueChange = vi.fn();
			const onKeyDown = vi.fn();
			const user = userEvent.setup();
			render(
				<RadioGroup
					defaultValue="500"
					onValueChange={onValueChange}
					onKeyDown={onKeyDown}
				>
					<RadioGroupItem value="250" label="250 GB" />
					<RadioGroupItem value="500" label="500 GB" />
				</RadioGroup>,
			);
			const first = screen.getByRole("radio", { name: "250 GB" });
			const second = screen.getByRole("radio", { name: "500 GB" });
			second.focus();

			await user.keyboard("{ArrowUp}");

			await waitFor(() =>
				expect(first).toHaveAttribute("aria-checked", "true"),
			);
			expect(first).toHaveFocus();
			expect(second).toHaveAttribute("aria-checked", "false");
			expect(onValueChange).toHaveBeenCalledTimes(1);
			expect(onValueChange).toHaveBeenCalledWith("250");
			expect(onKeyDown).toHaveBeenCalledTimes(1);
		});

		it("fires onValueChange once when a held arrow meets a controlled value the parent does not update", async () => {
			const onValueChange = vi.fn();
			const user = userEvent.setup();
			render(
				<RadioGroup value="500" onValueChange={onValueChange}>
					<RadioGroupItem value="250" label="250 GB" />
					<RadioGroupItem value="500" label="500 GB" />
				</RadioGroup>,
			);
			screen.getByRole("radio", { name: "500 GB" }).focus();

			// Hold the key past the timers, then release it.
			await user.keyboard("{ArrowUp>}");
			await new Promise((r) => setTimeout(r, 50));
			await user.keyboard("{/ArrowUp}");

			expect(onValueChange).toHaveBeenCalledTimes(1);
			expect(onValueChange).toHaveBeenCalledWith("250");
		});

		it("fires onValueChange once on a quick press with a controlled value the parent does not update", async () => {
			const onValueChange = vi.fn();
			const user = userEvent.setup();
			render(
				<RadioGroup value="500" onValueChange={onValueChange}>
					<RadioGroupItem value="250" label="250 GB" />
					<RadioGroupItem value="500" label="500 GB" />
				</RadioGroup>,
			);
			screen.getByRole("radio", { name: "500 GB" }).focus();

			await user.keyboard("{ArrowUp}");
			await new Promise((r) => setTimeout(r, 50));

			expect(onValueChange).toHaveBeenCalledTimes(1);
		});

		// Inside a <form> Radix also clicks a hidden input; that must not count as, or hide, the radio click.
		it("fires onValueChange once on a held arrow inside a form when the parent does not update the value", async () => {
			const onValueChange = vi.fn();
			const user = userEvent.setup();
			render(
				<form>
					<RadioGroup value="500" name="size" onValueChange={onValueChange}>
						<RadioGroupItem value="250" label="250 GB" />
						<RadioGroupItem value="500" label="500 GB" />
					</RadioGroup>
				</form>,
			);
			screen.getByRole("radio", { name: "500 GB" }).focus();

			await user.keyboard("{ArrowUp>}");
			await new Promise((r) => setTimeout(r, 50));
			await user.keyboard("{/ArrowUp}");

			expect(onValueChange).toHaveBeenCalledTimes(1);
			expect(onValueChange).toHaveBeenCalledWith("250");
		});

		// Inside a <form> Radix also clicks a hidden input; that must not count as, or hide, the radio click.
		it("checks the next item on a quick press inside a form", async () => {
			const onValueChange = vi.fn();
			const user = userEvent.setup();
			render(
				<form>
					<RadioGroup
						defaultValue="500"
						name="size"
						onValueChange={onValueChange}
					>
						<RadioGroupItem value="250" label="250 GB" />
						<RadioGroupItem value="500" label="500 GB" />
					</RadioGroup>
				</form>,
			);
			screen.getByRole("radio", { name: "500 GB" }).focus();
			await user.keyboard("{ArrowUp}");
			await waitFor(() => expect(onValueChange).toHaveBeenCalledTimes(1));
			await new Promise((r) => setTimeout(r, 50));
			expect(onValueChange).toHaveBeenCalledTimes(1);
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
