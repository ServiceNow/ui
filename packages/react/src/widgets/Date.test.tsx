import type { WidgetContext } from "@servicenow/ui-sdk";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { dateWidget } from "./Date";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "due_date",
		schema: { type: "string", format: "date" },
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

describe("dateWidget", () => {
	it("renders a date picker text field", () => {
		const { container } = render(dateWidget(makeCtx()));
		expect(getInput(container)).toHaveAttribute("type", "text");
		expect(
			container.querySelector('button[aria-label="Choose date"]'),
		).not.toBeNull();
	});

	it("binds value from ctx.value", () => {
		const { container } = render(dateWidget(makeCtx({ value: "2024-06-15" })));
		expect(getInput(container)).toHaveValue("2024-06-15");
	});

	it("shows empty string when ctx.value is undefined", () => {
		const { container } = render(dateWidget(makeCtx({ value: undefined })));
		expect(getInput(container)).toHaveValue("");
	});

	it("calls setValue with the new date string", () => {
		const setValue = vi.fn();
		const { container } = render(dateWidget(makeCtx({ setValue })));
		fireEvent.change(getInput(container), { target: { value: "2024-12-31" } });
		expect(setValue).toHaveBeenCalledWith("2024-12-31");
	});

	it("calls setValue(undefined) when value is cleared", () => {
		const setValue = vi.fn();
		const { container } = render(
			dateWidget(makeCtx({ setValue, value: "2024-01-01" })),
		);
		fireEvent.change(getInput(container), { target: { value: "" } });
		expect(setValue).toHaveBeenCalledWith(undefined);
	});

	it("sets readOnly via ui:readonly", () => {
		const { container } = render(
			dateWidget(makeCtx({ ui: { "ui:readonly": true } })),
		);
		expect(getInput(container)).toHaveAttribute("readonly");
	});

	it("sets disabled via ui:disabled", () => {
		const { container } = render(
			dateWidget(makeCtx({ ui: { "ui:disabled": true } })),
		);
		expect(getInput(container)).toBeDisabled();
	});

	it("sets required when ctx.required is true", () => {
		const { container } = render(dateWidget(makeCtx({ required: true })));
		expect(getInput(container)).toHaveAttribute("required");
	});

	it("sets name attribute from ctx.name", () => {
		const { container } = render(dateWidget(makeCtx({ name: "birth_date" })));
		expect(getInput(container)).toHaveAttribute("name", "birth_date");
	});
});
