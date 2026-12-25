import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker";

async function openCalendar() {
	const user = userEvent.setup();
	await user.click(screen.getByRole("button", { name: "Choose date" }));
	return { user, dialog: screen.getByRole("dialog", { name: "Choose date" }) };
}

function dayButton(dialog: HTMLElement, isoDate: string) {
	const button = dialog.querySelector<HTMLButtonElement>(
		`button[data-date="${isoDate}"]`,
	);
	expect(button).not.toBeNull();
	return button as HTMLButtonElement;
}

describe("DatePicker", () => {
	describe("text field", () => {
		it("shows the value and a date placeholder", () => {
			render(<DatePicker aria-label="Due" value="2024-06-15" />);
			const input = screen.getByRole("textbox", { name: "Due" });
			expect(input).toHaveValue("2024-06-15");
			expect(input).toHaveAttribute("placeholder", "YYYY-MM-DD");
		});

		it("reports a typed date", () => {
			const onValueChange = vi.fn();
			render(<DatePicker aria-label="Due" onValueChange={onValueChange} />);
			fireEvent.change(screen.getByRole("textbox"), {
				target: { value: "2024-12-31" },
			});
			expect(onValueChange).toHaveBeenCalledWith("2024-12-31");
		});

		it("reports text that is not a date as typed, so validation can flag it", () => {
			const onValueChange = vi.fn();
			render(<DatePicker aria-label="Due" onValueChange={onValueChange} />);
			fireEvent.change(screen.getByRole("textbox"), {
				target: { value: "15/06/2024" },
			});
			expect(onValueChange).toHaveBeenCalledWith("15/06/2024");
			expect(screen.getByRole("textbox")).toHaveValue("15/06/2024");
		});

		it("reports undefined when the field is cleared", () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Due"
					defaultValue="2024-01-01"
					onValueChange={onValueChange}
				/>,
			);
			fireEvent.change(screen.getByRole("textbox"), { target: { value: "" } });
			expect(onValueChange).toHaveBeenCalledWith(undefined);
		});

		it("reports a typed date-time with the T separator", () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Opened"
					withTime
					onValueChange={onValueChange}
				/>,
			);
			fireEvent.change(screen.getByRole("textbox"), {
				target: { value: "2024-06-15 09:05" },
			});
			expect(onValueChange).toHaveBeenCalledWith("2024-06-15T09:05");
		});

		it("shows a keyboard with the date separators", () => {
			render(<DatePicker aria-label="Due" />);
			expect(screen.getByRole("textbox")).not.toHaveAttribute("inputmode");
		});

		it("shows an empty field when the parent clears a controlled value", () => {
			const { rerender } = render(
				<DatePicker
					aria-label="Due"
					value="2024-06-15"
					onValueChange={vi.fn()}
				/>,
			);
			fireEvent.change(screen.getByRole("textbox"), {
				target: { value: "2024-06-20" },
			});
			rerender(
				<DatePicker
					aria-label="Due"
					value={undefined}
					onValueChange={vi.fn()}
				/>,
			);
			expect(screen.getByRole("textbox")).toHaveValue("");
		});

		it("disables the calendar button when read-only", () => {
			render(<DatePicker aria-label="Due" readOnly value="2024-06-15" />);
			expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
			expect(
				screen.getByRole("button", { name: "Choose date" }),
			).toBeDisabled();
		});
	});

	describe("calendar", () => {
		it("opens on the selected month with locale names, focusing the selected day", async () => {
			render(<DatePicker aria-label="Due" value="2024-06-15" locale="en-US" />);
			const { dialog } = await openCalendar();
			const grid = within(dialog).getByRole("grid", { name: "June 2024" });
			const weekdays = within(grid)
				.getAllByRole("columnheader")
				.map((th) => th.textContent);
			expect(weekdays).toEqual([
				"Sun",
				"Mon",
				"Tue",
				"Wed",
				"Thu",
				"Fri",
				"Sat",
			]);
			const selected = dayButton(dialog, "2024-06-15");
			expect(selected).toHaveFocus();
			expect(selected).toHaveAccessibleName("Saturday, June 15, 2024");
			expect(selected.closest('[role="gridcell"]')).toHaveAttribute(
				"aria-selected",
				"true",
			);
		});

		it("starts the week on the locale's first day", async () => {
			render(
				<DatePicker aria-label="Fällig" value="2024-06-15" locale="de-DE" />,
			);
			const { dialog } = await openCalendar();
			expect(
				within(dialog).getByRole("grid", { name: "Juni 2024" }),
			).toBeVisible();
			expect(within(dialog).getAllByRole("columnheader")[0]).toHaveAttribute(
				"abbr",
				"Montag",
			);
		});

		it("keeps focus and pointer events in the calendar from a wrapping tooltip", async () => {
			const onFocus = vi.fn();
			const onPointerMove = vi.fn();
			render(
				<div onFocus={onFocus} onPointerMove={onPointerMove}>
					<DatePicker aria-label="Due" value="2024-06-15" />
				</div>,
			);
			const { user, dialog } = await openCalendar();
			onFocus.mockClear();
			onPointerMove.mockClear();
			await user.hover(dayButton(dialog, "2024-06-20"));
			await user.keyboard("{ArrowRight}");
			expect(onPointerMove).not.toHaveBeenCalled();
			expect(onFocus).not.toHaveBeenCalled();
		});

		it.each([
			["disabled", { disabled: true }],
			["read-only", { readOnly: true }],
		])("closes the open calendar when the picker becomes %s", async (_, lock) => {
			const { rerender } = render(
				<DatePicker aria-label="Due" value="2024-06-15" />,
			);
			await openCalendar();
			rerender(<DatePicker aria-label="Due" value="2024-06-15" {...lock} />);
			expect(screen.queryByRole("dialog")).toBeNull();
			rerender(<DatePicker aria-label="Due" value="2024-06-15" />);
			expect(screen.queryByRole("dialog")).toBeNull();
		});

		it("selects a clicked day and closes", async () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Due"
					defaultValue="2024-06-15"
					onValueChange={onValueChange}
					locale="en-US"
				/>,
			);
			const { user, dialog } = await openCalendar();
			await user.click(dayButton(dialog, "2024-06-20"));
			expect(onValueChange).toHaveBeenCalledWith("2024-06-20");
			expect(screen.queryByRole("dialog")).toBeNull();
			expect(screen.getByRole("textbox")).toHaveValue("2024-06-20");
		});

		it("moves focus with the keyboard and selects with Enter", async () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Due"
					defaultValue="2024-01-31"
					onValueChange={onValueChange}
					locale="en-US"
				/>,
			);
			const { user } = await openCalendar();
			await user.keyboard("{ArrowRight}");
			expect(screen.getByRole("grid")).toHaveAccessibleName("February 2024");
			expect(
				screen.getByRole("button", { name: /February 1, 2024/ }),
			).toHaveFocus();
			await user.keyboard("{ArrowDown}{End}");
			expect(
				screen.getByRole("button", { name: /February 10, 2024/ }),
			).toHaveFocus();
			await user.keyboard("{Home}{ArrowLeft}");
			expect(
				screen.getByRole("button", { name: /February 3, 2024/ }),
			).toHaveFocus();
			await user.keyboard("{PageDown}");
			expect(
				screen.getByRole("button", { name: /March 3, 2024/ }),
			).toHaveFocus();
			await user.keyboard("{Shift>}{PageUp}{/Shift}");
			expect(
				screen.getByRole("button", { name: /March 3, 2023/ }),
			).toHaveFocus();
			await user.keyboard("{Enter}");
			expect(onValueChange).toHaveBeenLastCalledWith("2023-03-03");
			expect(screen.queryByRole("dialog")).toBeNull();
		});

		it("clamps the day when paging into a shorter month", async () => {
			render(<DatePicker aria-label="Due" value="2024-01-31" locale="en-US" />);
			const { user } = await openCalendar();
			await user.keyboard("{PageDown}");
			expect(
				screen.getByRole("button", { name: /February 29, 2024/ }),
			).toHaveFocus();
		});

		it("keeps years before 100 in their own century", async () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Due"
					value="0100-06-15"
					onValueChange={onValueChange}
				/>,
			);
			const { user, dialog } = await openCalendar();
			expect(dayButton(dialog, "0100-06-15")).toHaveFocus();
			await user.keyboard("{Shift>}{PageUp}{/Shift}{Enter}");
			expect(onValueChange).toHaveBeenCalledWith("0099-06-15");
		});

		it("changes month with the header buttons", async () => {
			render(<DatePicker aria-label="Due" value="2024-06-15" locale="en-US" />);
			const { user, dialog } = await openCalendar();
			await user.click(
				within(dialog).getByRole("button", { name: "Next month" }),
			);
			expect(within(dialog).getByRole("grid")).toHaveAccessibleName(
				"July 2024",
			);
			await user.click(
				within(dialog).getByRole("button", { name: "Previous month" }),
			);
			await user.click(
				within(dialog).getByRole("button", { name: "Previous month" }),
			);
			expect(within(dialog).getByRole("grid")).toHaveAccessibleName("May 2024");
		});

		it("uses the labels it is given", async () => {
			render(
				<DatePicker
					aria-label="Fällig"
					labels={{ trigger: "Datum wählen", nextMonth: "Nächster Monat" }}
				/>,
			);
			await userEvent.click(
				screen.getByRole("button", { name: "Datum wählen" }),
			);
			expect(
				screen.getByRole("button", { name: "Nächster Monat" }),
			).toBeInTheDocument();
			expect(
				screen.getByRole("button", { name: "Previous month" }),
			).toBeInTheDocument();
		});
	});

	describe("with time", () => {
		it("keeps the time when a day is picked and stays open", async () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Opened"
					withTime
					defaultValue="2024-06-15T10:30:00"
					onValueChange={onValueChange}
					locale="en-US"
				/>,
			);
			const { user, dialog } = await openCalendar();
			await user.click(dayButton(dialog, "2024-06-18"));
			expect(onValueChange).toHaveBeenLastCalledWith("2024-06-18T10:30:00");
			expect(screen.getByRole("dialog")).toBeInTheDocument();
			expect(screen.getByRole("textbox")).toHaveValue("2024-06-18 10:30:00");
		});

		it("starts at midnight when no time is set", async () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Opened"
					withTime
					onValueChange={onValueChange}
					locale="en-US"
				/>,
			);
			const { user } = await openCalendar();
			await user.keyboard("{Enter}");
			expect(onValueChange).toHaveBeenLastCalledWith(
				expect.stringMatching(/^\d{4}-\d{2}-\d{2}T00:00$/),
			);
		});

		it("sets the time from the time input and closes on Done", async () => {
			const onValueChange = vi.fn();
			render(
				<DatePicker
					aria-label="Opened"
					withTime
					defaultValue="2024-06-15T10:30"
					onValueChange={onValueChange}
				/>,
			);
			const { user, dialog } = await openCalendar();
			fireEvent.change(within(dialog).getByLabelText("Time"), {
				target: { value: "17:45" },
			});
			expect(onValueChange).toHaveBeenLastCalledWith("2024-06-15T17:45");
			await user.click(within(dialog).getByRole("button", { name: "Done" }));
			expect(screen.queryByRole("dialog")).toBeNull();
			expect(screen.getByRole("textbox")).toHaveValue("2024-06-15 17:45");
		});
	});
});
