import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DateStepper } from "./DateStepper";

const tuesday = new Date(2026, 11, 22, 9, 30);

function ControlledStepper({ initial = tuesday }: { initial?: Date }) {
	const [value, setValue] = useState(initial);
	return <DateStepper value={value} onValueChange={setValue} locale="en-US" />;
}

function shownDate() {
	return screen.getByRole("group", { name: "Date" }).querySelector("time");
}

describe("DateStepper", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("renders a labelled group with the formatted date", () => {
		render(<ControlledStepper />);
		const time = shownDate();
		expect(time).not.toBeNull();
		expect(time).toHaveTextContent("Tue, Dec 22, 2026");
		expect(time).toHaveAttribute("datetime", "2026-12-22");
	});

	it("steps back and forward one day", async () => {
		const user = userEvent.setup();
		render(<ControlledStepper />);
		await user.click(screen.getByRole("button", { name: "Next day" }));
		expect(shownDate()).toHaveAttribute("datetime", "2026-12-23");
		await user.click(screen.getByRole("button", { name: "Previous day" }));
		await user.click(screen.getByRole("button", { name: "Previous day" }));
		expect(shownDate()).toHaveAttribute("datetime", "2026-12-21");
	});

	it("crosses month and year boundaries", async () => {
		const user = userEvent.setup();
		render(<ControlledStepper initial={new Date(2026, 11, 31)} />);
		await user.click(screen.getByRole("button", { name: "Next day" }));
		expect(shownDate()).toHaveAttribute("datetime", "2027-01-01");
	});

	it("keeps the time of day when it steps", async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(<DateStepper value={tuesday} onValueChange={onValueChange} />);
		await user.click(screen.getByRole("button", { name: "Next day" }));
		expect(onValueChange).toHaveBeenCalledWith(new Date(2026, 11, 23, 9, 30));
	});

	it("jumps to today and keeps the time of day", async () => {
		vi.useFakeTimers({ now: new Date(2027, 2, 4, 15, 0), toFake: ["Date"] });
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		render(<DateStepper value={tuesday} onValueChange={onValueChange} />);
		await user.click(screen.getByRole("button", { name: "Today" }));
		expect(onValueChange).toHaveBeenCalledWith(new Date(2027, 2, 4, 9, 30));
	});

	it("does not change the value it was given", async () => {
		const user = userEvent.setup();
		const value = new Date(tuesday);
		render(<DateStepper value={value} onValueChange={vi.fn()} />);
		await user.click(screen.getByRole("button", { name: "Next day" }));
		expect(value).toEqual(tuesday);
	});

	it("formats with the locale and format options", () => {
		render(
			<DateStepper
				value={tuesday}
				onValueChange={vi.fn()}
				locale="de-DE"
				format={{ day: "numeric", month: "long" }}
			/>,
		);
		expect(shownDate()).toHaveTextContent("22. Dezember");
	});

	it("uses translated labels", () => {
		render(
			<DateStepper
				value={tuesday}
				onValueChange={vi.fn()}
				aria-label="Datum"
				labels={{
					previous: "Vorheriger Tag",
					next: "Nächster Tag",
					today: "Heute",
				}}
			/>,
		);
		expect(screen.getByRole("group", { name: "Datum" })).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Vorheriger Tag" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Nächster Tag" }),
		).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Heute" })).toBeInTheDocument();
	});

	it("announces the new date politely", () => {
		render(<ControlledStepper />);
		expect(shownDate()).toHaveAttribute("aria-live", "polite");
	});

	it("merges className", () => {
		render(
			<DateStepper value={tuesday} onValueChange={vi.fn()} className="extra" />,
		);
		expect(screen.getByRole("group")).toHaveClass("ds-date-stepper", "extra");
	});
});
