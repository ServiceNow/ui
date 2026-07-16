import type { WidgetContext } from "@servicenow/core-components";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { stringWidget } from "./String";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "testfield",
		schema: { type: "string" },
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

describe("stringWidget", () => {
	describe("input element", () => {
		it("renders a text input", () => {
			render(stringWidget(makeCtx()));
			expect(screen.getByRole("textbox")).toBeInTheDocument();
		});

		it("binds value from ctx.value", () => {
			render(stringWidget(makeCtx({ value: "hello" })));
			expect(screen.getByRole("textbox")).toHaveValue("hello");
		});

		it("shows empty string when ctx.value is undefined", () => {
			render(stringWidget(makeCtx({ value: undefined })));
			expect(screen.getByRole("textbox")).toHaveValue("");
		});

		it("sets name attribute from ctx.name", () => {
			render(stringWidget(makeCtx({ name: "first_name" })));
			expect(screen.getByRole("textbox")).toHaveAttribute("name", "first_name");
		});

		it("marks the input invalid when ctx.errors is present", () => {
			render(stringWidget(makeCtx({ errors: ["Required"] })));
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});

		it("is not invalid without errors", () => {
			render(stringWidget(makeCtx()));
			expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
		});
	});

	describe("onChange", () => {
		it("calls ctx.setValue with the new string value", () => {
			const setValue = vi.fn();
			render(stringWidget(makeCtx({ setValue })));
			fireEvent.change(screen.getByRole("textbox"), {
				target: { value: "typed" },
			});
			expect(setValue).toHaveBeenCalledWith("typed");
		});
	});

	describe("schema-driven attributes", () => {
		it("forwards maxLength from schema", () => {
			render(
				stringWidget(makeCtx({ schema: { type: "string", maxLength: 50 } })),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "50");
		});

		it("does not set maxLength when absent from schema", () => {
			render(stringWidget(makeCtx()));
			expect(screen.getByRole("textbox")).not.toHaveAttribute("maxlength");
		});

		it("forwards minLength from schema", () => {
			render(
				stringWidget(makeCtx({ schema: { type: "string", minLength: 3 } })),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute("minlength", "3");
		});

		it("forwards pattern from schema", () => {
			render(
				stringWidget(
					makeCtx({ schema: { type: "string", pattern: "^[a-z]+$" } }),
				),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"pattern",
				"^[a-z]+$",
			);
		});
	});

	describe("disabled / readOnly", () => {
		it("sets readOnly via ui:readonly", () => {
			render(stringWidget(makeCtx({ ui: { "ui:readonly": true } })));
			expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
		});

		it("sets readOnly via schema.readOnly", () => {
			render(
				stringWidget(
					makeCtx({ schema: { type: "string", readOnly: true } as never }),
				),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute("readonly");
		});

		it("sets disabled via ui:disabled", () => {
			render(stringWidget(makeCtx({ ui: { "ui:disabled": true } })));
			expect(screen.getByRole("textbox")).toBeDisabled();
		});
	});

	describe("placeholder", () => {
		it("forwards placeholder from ui:placeholder", () => {
			render(
				stringWidget(makeCtx({ ui: { "ui:placeholder": "Enter text…" } })),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"placeholder",
				"Enter text…",
			);
		});
	});

	describe("required", () => {
		it("sets required attribute when ctx.required is true", () => {
			render(stringWidget(makeCtx({ required: true })));
			expect(screen.getByRole("textbox")).toHaveAttribute("required");
		});

		it("shows required marker in label", () => {
			const { container } = render(stringWidget(makeCtx({ required: true })));
			expect(
				container.querySelector(".ds-form__required-marker"),
			).toBeInTheDocument();
		});
	});

	describe("label", () => {
		it("renders label from schema.title", () => {
			render(
				stringWidget(
					makeCtx({ schema: { type: "string", title: "Full Name" } }),
				),
			);
			const label = document.querySelector(".ds-form__label");
			expect(label?.textContent).toContain("Full Name");
		});

		it("falls back to ctx.name when no schema.title", () => {
			render(stringWidget(makeCtx({ name: "email_addr" })));
			const label = document.querySelector(".ds-form__label");
			expect(label?.textContent).toContain("email_addr");
		});
	});

	describe("hint tooltip", () => {
		it("renders without error when schema.description is set", () => {
			expect(() =>
				render(
					stringWidget(
						makeCtx({
							schema: { type: "string", description: "Helper text" },
						}),
					),
				),
			).not.toThrow();
		});
	});
});
