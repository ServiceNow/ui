import type { WidgetContext } from "@servicenow/ui-sdk";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { passwordWidget } from "./Password";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "password",
		schema: { type: "string" },
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

function getInput() {
	// password inputs don't have an accessible role — query by type
	return document.querySelector('input[type="password"]') as HTMLInputElement;
}

describe("passwordWidget", () => {
	it("renders a password input", () => {
		render(passwordWidget(makeCtx()));
		expect(getInput()).toBeInTheDocument();
	});

	it("sets autoComplete=new-password", () => {
		render(passwordWidget(makeCtx()));
		expect(getInput()).toHaveAttribute("autocomplete", "new-password");
	});

	it("binds value from ctx.value", () => {
		render(passwordWidget(makeCtx({ value: "secret" })));
		expect(getInput()).toHaveValue("secret");
	});

	it("shows a stored secret as dots", () => {
		render(
			passwordWidget(makeCtx({ value: undefined, displayValue: "**********" })),
		);
		const input = getInput();
		expect(input).not.toBeNull();
		expect(input).toHaveValue("**********");
		expect(input).not.toHaveAttribute("placeholder");
	});

	it("clears the dots on focus and restores them on blur when nothing is typed", () => {
		const setValue = vi.fn();
		render(
			passwordWidget(
				makeCtx({ value: undefined, displayValue: "**********", setValue }),
			),
		);
		const input = getInput();
		expect(input).not.toBeNull();
		fireEvent.focus(input);
		expect(input).toHaveValue("");
		fireEvent.blur(input);
		expect(input).toHaveValue("**********");
		expect(setValue).not.toHaveBeenCalled();
	});

	it("sends only what the user types over a stored secret", () => {
		const setValue = vi.fn();
		render(
			passwordWidget(
				makeCtx({ value: undefined, displayValue: "**********", setValue }),
			),
		);
		const input = getInput();
		expect(input).not.toBeNull();
		fireEvent.focus(input);
		fireEvent.change(input, { target: { value: "n" } });
		expect(setValue).toHaveBeenCalledWith("n");
	});

	it("keeps the dots on focus when the field is read-only", () => {
		render(
			passwordWidget(
				makeCtx({
					value: undefined,
					displayValue: "**********",
					ui: { "ui:readonly": true },
				}),
			),
		);
		const input = getInput();
		expect(input).not.toBeNull();
		fireEvent.focus(input);
		expect(input).toHaveValue("**********");
	});

	it("shows the typed value instead of the dots", () => {
		render(
			passwordWidget(makeCtx({ value: "n3w", displayValue: "**********" })),
		);
		expect(getInput()).toHaveValue("n3w");
	});

	it("shows empty string when ctx.value is undefined", () => {
		render(passwordWidget(makeCtx({ value: undefined })));
		expect(getInput()).toHaveValue("");
	});

	it("calls setValue with the typed value", () => {
		const setValue = vi.fn();
		render(passwordWidget(makeCtx({ setValue })));
		fireEvent.change(getInput(), { target: { value: "newpass" } });
		expect(setValue).toHaveBeenCalledWith("newpass");
	});

	it("sets readOnly via ui:readonly", () => {
		render(passwordWidget(makeCtx({ ui: { "ui:readonly": true } })));
		expect(getInput()).toHaveAttribute("readonly");
	});

	it("sets disabled via ui:disabled", () => {
		render(passwordWidget(makeCtx({ ui: { "ui:disabled": true } })));
		expect(getInput()).toBeDisabled();
	});

	it("sets required when ctx.required is true", () => {
		render(passwordWidget(makeCtx({ required: true })));
		expect(getInput()).toHaveAttribute("required");
	});

	it("sets placeholder from ui:placeholder", () => {
		render(
			passwordWidget(makeCtx({ ui: { "ui:placeholder": "Enter password" } })),
		);
		expect(getInput()).toHaveAttribute("placeholder", "Enter password");
	});
});
