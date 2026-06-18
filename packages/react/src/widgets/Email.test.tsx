import type { WidgetContext } from "@servicenow/core-components";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { emailWidget } from "./Email";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "email",
		schema: { type: "string", format: "email" },
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

describe("emailWidget", () => {
	it("renders an email input", () => {
		render(emailWidget(makeCtx()));
		expect(screen.getByRole("textbox")).toHaveAttribute("type", "email");
	});

	it("binds value from ctx.value", () => {
		render(emailWidget(makeCtx({ value: "user@example.com" })));
		expect(screen.getByRole("textbox")).toHaveValue("user@example.com");
	});

	it("shows empty string when ctx.value is undefined", () => {
		render(emailWidget(makeCtx({ value: undefined })));
		expect(screen.getByRole("textbox")).toHaveValue("");
	});

	it("calls setValue with the typed value", () => {
		const setValue = vi.fn();
		render(emailWidget(makeCtx({ setValue })));
		fireEvent.change(screen.getByRole("textbox"), {
			target: { value: "new@example.com" },
		});
		expect(setValue).toHaveBeenCalledWith("new@example.com");
	});

	it("forwards maxLength from schema", () => {
		render(
			emailWidget(
				makeCtx({
					schema: { type: "string", format: "email", maxLength: 128 },
				}),
			),
		);
		expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "128");
	});

	it("does not set maxLength when absent", () => {
		render(emailWidget(makeCtx()));
		expect(screen.getByRole("textbox")).not.toHaveAttribute("maxlength");
	});

	it("forwards pattern from schema", () => {
		render(
			emailWidget(
				makeCtx({
					schema: { type: "string", format: "email", pattern: ".+@.+" },
				}),
			),
		);
		expect(screen.getByRole("textbox")).toHaveAttribute("pattern", ".+@.+");
	});

	it("sets readOnly via ui:readonly", () => {
		render(emailWidget(makeCtx({ ui: { "ui:readonly": true } })));
		expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
	});

	it("sets disabled via ui:disabled", () => {
		render(emailWidget(makeCtx({ ui: { "ui:disabled": true } })));
		expect(screen.getByRole("textbox")).toBeDisabled();
	});

	it("sets placeholder from ui:placeholder", () => {
		render(
			emailWidget(makeCtx({ ui: { "ui:placeholder": "you@example.com" } })),
		);
		expect(screen.getByRole("textbox")).toHaveAttribute(
			"placeholder",
			"you@example.com",
		);
	});

	it("sets required when ctx.required is true", () => {
		render(emailWidget(makeCtx({ required: true })));
		expect(screen.getByRole("textbox")).toHaveAttribute("required");
	});
});
