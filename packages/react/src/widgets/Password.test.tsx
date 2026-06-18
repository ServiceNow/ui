import type { WidgetContext } from "@servicenow/core-components";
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
