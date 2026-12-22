import type { WidgetContext } from "@servicenow/ui-sdk";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { datetimeWidget } from "./DateTime";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "created_at",
		schema: { type: "string", format: "date-time" },
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

function getInput(container: HTMLElement) {
	const input = container.querySelector<HTMLInputElement>("input[name]");
	expect(input).not.toBeNull();
	return input as HTMLInputElement;
}

describe("datetimeWidget", () => {
	it("renders a date-time picker text field", () => {
		const { container } = render(datetimeWidget(makeCtx()));
		expect(getInput(container)).toHaveAttribute(
			"placeholder",
			"YYYY-MM-DD hh:mm",
		);
	});

	it("shows an ISO date-time with a space between date and time", () => {
		const { container } = render(
			datetimeWidget(makeCtx({ value: "2024-06-15T10:30" })),
		);
		expect(getInput(container)).toHaveValue("2024-06-15 10:30");
	});

	it("shows a Glide-format date-time as it is", () => {
		const { container } = render(
			datetimeWidget(makeCtx({ value: "2024-06-15 10:30:00" })),
		);
		expect(getInput(container)).toHaveValue("2024-06-15 10:30:00");
	});

	it("saves a typed Glide-format date-time with the T separator", () => {
		const setValue = vi.fn();
		const { container } = render(datetimeWidget(makeCtx({ setValue })));
		fireEvent.change(getInput(container), {
			target: { value: "2024-12-31 23:59" },
		});
		expect(setValue).toHaveBeenCalledWith("2024-12-31T23:59");
	});

	it("shows empty string when ctx.value is undefined", () => {
		const { container } = render(datetimeWidget(makeCtx({ value: undefined })));
		expect(getInput(container)).toHaveValue("");
	});

	it("calls setValue with the new datetime string", () => {
		const setValue = vi.fn();
		const { container } = render(datetimeWidget(makeCtx({ setValue })));
		fireEvent.change(getInput(container), {
			target: { value: "2024-12-31T23:59" },
		});
		expect(setValue).toHaveBeenCalledWith("2024-12-31T23:59");
	});

	it("calls setValue(undefined) when value is cleared", () => {
		const setValue = vi.fn();
		const { container } = render(
			datetimeWidget(makeCtx({ setValue, value: "2024-01-01T00:00" })),
		);
		fireEvent.change(getInput(container), { target: { value: "" } });
		expect(setValue).toHaveBeenCalledWith(undefined);
	});

	it("sets readOnly via ui:readonly", () => {
		const { container } = render(
			datetimeWidget(makeCtx({ ui: { "ui:readonly": true } })),
		);
		expect(getInput(container)).toHaveAttribute("readonly");
	});

	it("sets disabled via ui:disabled", () => {
		const { container } = render(
			datetimeWidget(makeCtx({ ui: { "ui:disabled": true } })),
		);
		expect(getInput(container)).toBeDisabled();
	});

	it("sets required when ctx.required is true", () => {
		const { container } = render(datetimeWidget(makeCtx({ required: true })));
		expect(getInput(container)).toHaveAttribute("required");
	});
});
