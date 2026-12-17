import type { WidgetContext } from "@servicenow/ui-sdk";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { textareaWidget } from "./Textarea";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "notes",
		schema: { type: "string" },
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

describe("textareaWidget", () => {
	describe("rows", () => {
		it("defaults to 4 rows", () => {
			render(textareaWidget(makeCtx()));
			expect(screen.getByRole("textbox")).toHaveAttribute("rows", "4");
		});

		it("uses rows from ui:options when provided", () => {
			render(textareaWidget(makeCtx({ ui: { "ui:options": { rows: 8 } } })));
			expect(screen.getByRole("textbox")).toHaveAttribute("rows", "8");
		});

		it("falls back to 4 when ui:options.rows is not a number", () => {
			render(
				textareaWidget(makeCtx({ ui: { "ui:options": { rows: "auto" } } })),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute("rows", "4");
		});
	});

	describe("value", () => {
		it("binds value from ctx.value", () => {
			render(textareaWidget(makeCtx({ value: "my notes" })));
			expect(screen.getByRole("textbox")).toHaveValue("my notes");
		});

		it("shows empty string when ctx.value is undefined", () => {
			render(textareaWidget(makeCtx({ value: undefined })));
			expect(screen.getByRole("textbox")).toHaveValue("");
		});
	});

	describe("onChange", () => {
		it("calls ctx.setValue with the new value", () => {
			const setValue = vi.fn();
			render(textareaWidget(makeCtx({ setValue })));
			fireEvent.change(screen.getByRole("textbox"), {
				target: { value: "updated text" },
			});
			expect(setValue).toHaveBeenCalledWith("updated text");
		});
	});

	describe("schema-driven attributes", () => {
		it("forwards maxLength from schema", () => {
			render(
				textareaWidget(makeCtx({ schema: { type: "string", maxLength: 500 } })),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "500");
		});

		it("forwards minLength from schema", () => {
			render(
				textareaWidget(makeCtx({ schema: { type: "string", minLength: 10 } })),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute("minlength", "10");
		});

		it("does not set maxLength when absent", () => {
			render(textareaWidget(makeCtx()));
			expect(screen.getByRole("textbox")).not.toHaveAttribute("maxlength");
		});
	});

	describe("disabled / readOnly", () => {
		it("shows the display value of a field the schema marks read-only", () => {
			render(
				textareaWidget(
					makeCtx({
						schema: { type: "string", readOnly: true },
						value: "6816f79cc0a8016401c5a33be04be441",
						displayValue: "System Administrator",
					}),
				),
			);
			expect(screen.getByRole("textbox")).toHaveValue("System Administrator");
		});

		it("sets readOnly via ui:readonly", () => {
			render(textareaWidget(makeCtx({ ui: { "ui:readonly": true } })));
			expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
		});

		it("sets disabled via ui:disabled", () => {
			render(textareaWidget(makeCtx({ ui: { "ui:disabled": true } })));
			expect(screen.getByRole("textbox")).toBeDisabled();
		});
	});

	describe("required", () => {
		it("sets required attribute when ctx.required is true", () => {
			render(textareaWidget(makeCtx({ required: true })));
			expect(screen.getByRole("textbox")).toHaveAttribute("required");
		});
	});

	describe("placeholder", () => {
		it("sets placeholder from ui:placeholder", () => {
			render(
				textareaWidget(makeCtx({ ui: { "ui:placeholder": "Write here…" } })),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"placeholder",
				"Write here…",
			);
		});
	});

	describe("name", () => {
		it("sets name attribute from ctx.name", () => {
			render(textareaWidget(makeCtx({ name: "body" })));
			expect(screen.getByRole("textbox")).toHaveAttribute("name", "body");
		});
	});
});
