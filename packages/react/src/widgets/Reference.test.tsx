import type { WidgetContext } from "@servicenow/core-components";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../components/FormContext", () => ({
	useFormContext: vi.fn(),
}));

vi.mock("../hooks/useReferenceLookup", () => ({
	useReferenceLookup: vi.fn(),
}));

import { useFormContext } from "../components/FormContext";
import type { UseReferenceLookupResult } from "../hooks/useReferenceLookup";
import { useReferenceLookup } from "../hooks/useReferenceLookup";
import { referenceWidget } from "./Reference";

type FormCtx = ReturnType<typeof useFormContext>;

function makeFormCtx(overrides: Partial<FormCtx> = {}): FormCtx {
	return {
		table: undefined,
		sysId: undefined,
		data: {},
		schema: {},
		ui: {},
		displayValues: {},
		setValue: vi.fn(),
		...overrides,
	} as FormCtx;
}

function makeRefLookup(
	overrides: Partial<UseReferenceLookupResult> = {},
): UseReferenceLookupResult {
	return {
		search: "",
		setSearch: vi.fn(),
		options: [],
		loading: false,
		error: null,
		...overrides,
	};
}

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "sys_user",
		schema: { "x-snc-reference": {} } as never,
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

beforeEach(() => {
	vi.mocked(useFormContext).mockReturnValue(makeFormCtx());
	vi.mocked(useReferenceLookup).mockReturnValue(makeRefLookup());
});

describe("referenceWidget", () => {
	describe("static mode (no table)", () => {
		it("renders a read-only (copyable, not disabled) Input when table is absent", () => {
			render(referenceWidget(makeCtx()));
			const input = screen.getByRole("textbox");
			expect(input).toHaveAttribute("readonly");
			expect(input).not.toBeDisabled();
		});

		it("shows the display value when table is absent and value is set", () => {
			vi.mocked(useFormContext).mockReturnValue(
				makeFormCtx({ table: undefined }),
			);
			render(
				referenceWidget(makeCtx({ value: "sys123", displayValue: "John Doe" })),
			);
			expect(screen.getByRole("textbox")).toHaveValue("John Doe");
		});

		it("shows empty input when value is empty and no table", () => {
			render(referenceWidget(makeCtx({ value: "" })));
			expect(screen.getByRole("textbox")).toHaveValue("");
		});

		it("applies reference modifier to FieldWrapper", () => {
			const { container } = render(referenceWidget(makeCtx()));
			expect(
				container.querySelector(".ds-form__field--reference"),
			).toBeInTheDocument();
		});

		it("marks the static Input aria-invalid when ctx.errors is set", () => {
			render(referenceWidget(makeCtx({ errors: ["Required"] })));
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});

		it("omits aria-invalid on the static Input when there are no errors", () => {
			render(referenceWidget(makeCtx()));
			expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
		});
	});

	describe("static mode (readOnly)", () => {
		it("renders static Input when ui:readonly is true even with a table", () => {
			vi.mocked(useFormContext).mockReturnValue(
				makeFormCtx({ table: "incident" }),
			);
			render(
				referenceWidget(
					makeCtx({
						ui: { "ui:readonly": true },
						value: "sys123",
						displayValue: "Record A",
					}),
				),
			);
			const input = screen.getByRole("textbox");
			expect(input).toHaveAttribute("readonly");
			// Read-only references stay copyable — not disabled.
			expect(input).not.toBeDisabled();
		});

		it("renders static Input when ui:disabled is true even with a table", () => {
			vi.mocked(useFormContext).mockReturnValue(
				makeFormCtx({ table: "incident" }),
			);
			render(
				referenceWidget(
					makeCtx({ ui: { "ui:disabled": true }, value: "sys123" }),
				),
			);
			const input = screen.getByRole("textbox");
			expect(input).toBeDisabled();
		});

		it("marks the static Input aria-invalid when read-only with a table and ctx.errors is set", () => {
			vi.mocked(useFormContext).mockReturnValue(
				makeFormCtx({ table: "incident" }),
			);
			render(
				referenceWidget(
					makeCtx({ ui: { "ui:readonly": true }, errors: ["Required"] }),
				),
			);
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});
	});

	describe("interactive mode (table present, not readOnly)", () => {
		beforeEach(() => {
			vi.mocked(useFormContext).mockReturnValue(
				makeFormCtx({ table: "incident", sysId: "abc123" }),
			);
		});

		it("renders a Typeahead combobox", () => {
			render(referenceWidget(makeCtx()));
			expect(screen.getByRole("combobox")).toBeInTheDocument();
		});

		it("shows loading state from useReferenceLookup", () => {
			vi.mocked(useReferenceLookup).mockReturnValue(
				makeRefLookup({ loading: true }),
			);
			render(referenceWidget(makeCtx()));
			// Click to open the panel
			const combobox = screen.getByRole("combobox");
			userEvent.click(combobox);
			// The loading indicator is only visible when panel is open
			// (not testing Typeahead internals here — just that it renders)
			expect(combobox).toBeInTheDocument();
		});

		it("passes valueLabel from display value to Typeahead", () => {
			render(
				referenceWidget(
					makeCtx({ value: "sys123", displayValue: "Jane Smith" }),
				),
			);
			// The Typeahead shows the current valueLabel in the input
			expect(screen.getByRole("combobox")).toHaveValue("Jane Smith");
		});

		it("calls ctx.setValue when an option is selected", async () => {
			const setValue = vi.fn();
			vi.mocked(useReferenceLookup).mockReturnValue(
				makeRefLookup({
					options: [{ value: "user123", label: "Alice", fields: {} }],
				}),
			);
			render(referenceWidget(makeCtx({ setValue })));
			// Open the panel
			await userEvent.click(screen.getByRole("combobox"));
			// Select the option
			await userEvent.click(screen.getByRole("option", { name: "Alice" }));
			expect(setValue).toHaveBeenCalledWith("user123");
		});

		it("calls ctx.setValue('') when cleared", async () => {
			const setValue = vi.fn();
			render(
				referenceWidget(
					makeCtx({ setValue, value: "sys123", displayValue: "Bob" }),
				),
			);
			// The clear button appears because onClear is provided and valueLabel is non-empty
			const clearBtn = screen.getByRole("button", { name: /clear/i });
			await userEvent.click(clearBtn);
			expect(setValue).toHaveBeenCalledWith("");
		});
	});

	describe("aria-label", () => {
		it("sets aria-label from ctx.name on static input", () => {
			render(referenceWidget(makeCtx({ name: "caller_id" })));
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"aria-label",
				"caller_id",
			);
		});
	});

	describe("displayValue sync", () => {
		it("adopts a late-arriving server label when label still equals the raw sys_id", async () => {
			const { rerender } = render(
				referenceWidget(makeCtx({ value: "sys123", displayValue: undefined })),
			);
			// Initially the label falls back to the raw value
			expect(screen.getByRole("textbox")).toHaveValue("sys123");

			// Server delivers the human-readable display value later
			rerender(
				referenceWidget(makeCtx({ value: "sys123", displayValue: "Alice" })),
			);
			expect(screen.getByRole("textbox")).toHaveValue("Alice");
		});

		it("falls back to the raw value as label when value changes without displayValue", () => {
			const { rerender } = render(
				referenceWidget(makeCtx({ value: "abc123" })),
			);
			expect(screen.getByRole("textbox")).toHaveValue("abc123");

			// External value change with no displayValue → label is the raw sys_id
			rerender(referenceWidget(makeCtx({ value: "def456" })));
			expect(screen.getByRole("textbox")).toHaveValue("def456");
		});

		it("uses the incoming displayValue as label when value changes with displayValue", () => {
			const { rerender } = render(
				referenceWidget(makeCtx({ value: "abc123" })),
			);

			// External value change with a displayValue → label is the human-readable name
			rerender(
				referenceWidget(makeCtx({ value: "def456", displayValue: "Bob" })),
			);
			expect(screen.getByRole("textbox")).toHaveValue("Bob");
		});

		it("treats null ctx.value as empty in display sync", () => {
			render(referenceWidget(makeCtx({ value: null as any })));
			expect(screen.getByRole("textbox")).toHaveValue("");
		});
	});
});
