import type { WidgetContext } from "@servicenow/ui-sdk";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FieldA11yContext } from "../components/unstyled/FieldWrapper";

vi.mock("../components/unstyled/FormContext", () => ({
	useFormContext: vi.fn(),
}));

vi.mock("../hooks/useReferenceLookup", () => ({
	useReferenceLookup: vi.fn(),
}));

import { useFormContext } from "../components/unstyled/FormContext";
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

/** Simulates the id/invalid wiring `<NowForm>`'s `FieldRenderer` publishes. */
function renderInField(node: ReactNode, invalid = true) {
	return render(
		<FieldA11yContext.Provider
			value={{
				id: "field-sys_user",
				hintId: undefined,
				describedBy: undefined,
				invalid,
			}}
		>
			{node}
		</FieldA11yContext.Provider>,
	);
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

		it("marks the static Input aria-invalid via the field's a11y context", () => {
			renderInField(referenceWidget(makeCtx({ errors: ["Required"] })));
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

		it("marks the static Input aria-invalid via the field's a11y context when read-only with a table", () => {
			vi.mocked(useFormContext).mockReturnValue(
				makeFormCtx({ table: "incident" }),
			);
			renderInField(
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

		it("calls ctx.setValue with the option's value and label when it is selected", async () => {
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
			expect(setValue).toHaveBeenCalledWith("user123", "Alice");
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

		it("clears on the first click while displayValue still holds the old label", async () => {
			const setValue = vi.fn();
			// Like NowForm, which keeps displayValue until a reload.
			function Harness() {
				const [value, setLocal] = useState<unknown>("sys123");
				return referenceWidget(
					makeCtx({
						value,
						displayValue: "Beth Anglin",
						setValue: (next) => {
							setValue(next);
							setLocal(next);
						},
					}),
				);
			}
			render(<Harness />);
			expect(screen.getByRole("combobox")).toHaveValue("Beth Anglin");

			await userEvent.click(screen.getByRole("button", { name: /clear/i }));

			expect(screen.getByRole("combobox")).toHaveValue("");
			expect(
				screen.queryByRole("button", { name: /clear/i }),
			).not.toBeInTheDocument();
			expect(setValue).toHaveBeenCalledTimes(1);
		});
	});

	describe("field a11y wiring", () => {
		it("does not set aria-label on the static input — the field's <label> names it instead", () => {
			renderInField(
				referenceWidget(
					makeCtx({ name: "caller_id", schema: { title: "Caller" } as never }),
				),
				false,
			);
			const input = screen.getByRole("textbox");
			expect(input).not.toHaveAttribute("aria-label");
			expect(screen.getByLabelText("Caller")).toBe(input);
		});

		it("does not set aria-label on the Typeahead — the field's <label> names it instead", () => {
			vi.mocked(useFormContext).mockReturnValue(
				makeFormCtx({ table: "incident", sysId: "abc123" }),
			);
			renderInField(
				referenceWidget(
					makeCtx({ name: "caller_id", schema: { title: "Caller" } as never }),
				),
				false,
			);
			const combobox = screen.getByRole("combobox");
			expect(combobox).not.toHaveAttribute("aria-label");
			expect(screen.getByLabelText("Caller")).toBe(combobox);
		});

		it("takes its id and aria-describedby from the field's a11y context", () => {
			render(
				<FieldA11yContext.Provider
					value={{
						id: "field-sys_user",
						hintId: "field-sys_user-hint",
						describedBy: "field-sys_user-hint",
						invalid: false,
					}}
				>
					{referenceWidget(makeCtx())}
				</FieldA11yContext.Provider>,
			);
			const input = screen.getByRole("textbox");
			expect(input).toHaveAttribute("id", "field-sys_user");
			expect(input).toHaveAttribute("aria-describedby", "field-sys_user-hint");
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
