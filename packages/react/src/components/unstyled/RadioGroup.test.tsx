import { act, render, screen, waitFor } from "@testing-library/react";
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
		const wait = () => new Promise((r) => setTimeout(r, 50));

		// Quick: the key is released at once (automation, on-screen keyboards), so
		// Radix does not select and the fallback has to.
		async function pressQuick() {
			await userEvent.setup().keyboard("{ArrowUp}");
			await wait();
		}

		// Held: the key is still down when Radix moves focus, so Radix selects the
		// radio itself and the fallback must not select it again.
		async function pressHeld() {
			const user = userEvent.setup();
			await user.keyboard("{ArrowUp>}");
			await wait();
			await user.keyboard("{/ArrowUp}");
			await wait();
		}

		// The parent keeps value="500", so the radio never shows as checked.
		function renderParentIgnoringChanges({ inForm = false } = {}) {
			const onValueChange = vi.fn();
			const group = (
				<RadioGroup value="500" name="size" onValueChange={onValueChange}>
					<RadioGroupItem value="250" label="250 GB" />
					<RadioGroupItem value="500" label="500 GB" />
				</RadioGroup>
			);
			render(inForm ? <form>{group}</form> : group);
			act(() => screen.getByRole("radio", { name: "500 GB" }).focus());
			return onValueChange;
		}

		// The first radio's onFocus cancels, so Radix does not select it.
		function renderWithCanceledFocus({ stopPropagation = false } = {}) {
			const onValueChange = vi.fn();
			render(
				<RadioGroup defaultValue="500" onValueChange={onValueChange}>
					<RadioGroupItem
						value="250"
						label="250 GB"
						onFocus={(event) => {
							event.preventDefault();
							if (stopPropagation) event.stopPropagation();
						}}
					/>
					<RadioGroupItem value="500" label="500 GB" />
				</RadioGroup>,
			);
			act(() => screen.getByRole("radio", { name: "500 GB" }).focus());
			return onValueChange;
		}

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
			act(() => second.focus());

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

		it("calls onValueChange once on a quick press, even if the parent ignores it", async () => {
			const onValueChange = renderParentIgnoringChanges();
			await pressQuick();
			expect(onValueChange).toHaveBeenCalledTimes(1);
			expect(onValueChange).toHaveBeenCalledWith("250");
		});

		it("calls onValueChange once on a quick press inside a form, even if the parent ignores it", async () => {
			const onValueChange = renderParentIgnoringChanges({ inForm: true });
			await pressQuick();
			expect(onValueChange).toHaveBeenCalledTimes(1);
			expect(onValueChange).toHaveBeenCalledWith("250");
		});

		it("calls onValueChange once on a held key, even if the parent ignores it", async () => {
			const onValueChange = renderParentIgnoringChanges();
			await pressHeld();
			expect(onValueChange).toHaveBeenCalledTimes(1);
			expect(onValueChange).toHaveBeenCalledWith("250");
		});

		it("calls onValueChange once on a held key inside a form, even if the parent ignores it", async () => {
			const onValueChange = renderParentIgnoringChanges({ inForm: true });
			await pressHeld();
			expect(onValueChange).toHaveBeenCalledTimes(1);
			expect(onValueChange).toHaveBeenCalledWith("250");
		});

		describe.each([
			["preventDefault()", false],
			["preventDefault() and stopPropagation()", true],
		])("when the radio onFocus calls %s", (_name, stopPropagation) => {
			it("does not call onValueChange on a quick press", async () => {
				const onValueChange = renderWithCanceledFocus({ stopPropagation });
				await pressQuick();
				expect(screen.getByRole("radio", { name: "250 GB" })).toHaveFocus();
				expect(onValueChange).not.toHaveBeenCalled();
			});

			it("does not call onValueChange on a held key", async () => {
				const onValueChange = renderWithCanceledFocus({ stopPropagation });
				await pressHeld();
				expect(screen.getByRole("radio", { name: "250 GB" })).toHaveFocus();
				expect(onValueChange).not.toHaveBeenCalled();
			});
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
