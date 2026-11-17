import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/nui-core", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/nui-core")>();
	return { ...actual, fetchChoiceData: vi.fn() };
});

// Mock the Select component family with a test double that exposes value/onValueChange
// through the DOM (data-value attribute) and allows firing onValueChange via buttons.
vi.mock("../components/unstyled/Select", () => ({
	Select: ({
		value,
		onValueChange,
		children,
		disabled,
		name,
	}: {
		value?: string;
		onValueChange?: (v: string) => void;
		children?: React.ReactNode;
		disabled?: boolean;
		name?: string;
	}) => (
		<div
			data-testid="select"
			data-value={value ?? ""}
			data-disabled={String(disabled)}
			data-name={name}
		>
			<button
				data-testid="fire-empty"
				onClick={() => onValueChange?.("")}
				type="button"
			>
				fire-empty
			</button>
			<button
				data-testid="fire-sentinel"
				onClick={() => onValueChange?.(" ")}
				type="button"
			>
				fire-sentinel
			</button>
			<button
				data-testid="fire-option"
				onClick={() => onValueChange?.("opt1")}
				type="button"
			>
				fire-opt1
			</button>
			<button
				data-testid="fire-two"
				onClick={() => onValueChange?.("2")}
				type="button"
			>
				fire-two
			</button>
			{children}
		</div>
	),
	SelectTrigger: ({ children, ...rest }: { children?: React.ReactNode }) => (
		<div data-testid="select-trigger" {...rest}>
			{children}
		</div>
	),
	SelectValue: ({ placeholder }: { placeholder?: string }) => (
		<span data-testid="select-value" data-placeholder={placeholder}>
			{placeholder}
		</span>
	),
	SelectContent: ({ children }: { children?: React.ReactNode }) => (
		<div data-testid="select-content">{children}</div>
	),
	SelectItem: ({
		value,
		children,
	}: {
		value: string;
		children?: React.ReactNode;
	}) => (
		<div data-testid="select-item" data-value={value}>
			{children}
		</div>
	),
	SelectGroup: ({ children }: { children?: React.ReactNode }) => (
		<div>{children}</div>
	),
	SelectLabel: ({ children }: { children?: React.ReactNode }) => (
		<div>{children}</div>
	),
}));

import {
	fetchChoiceData,
	type Option,
	type WidgetContext,
} from "@servicenow/nui-core";
import { FormContext, type FormContextValue } from "../components/FormContext";
import { selectWidget } from "./Select";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "status",
		schema: {
			type: "string",
			enum: ["", "open", "closed"],
		},
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

const EMPTY_SENTINEL = " "; // EMPTY_VALUE in the widget

describe("selectWidget", () => {
	describe("EMPTY_VALUE sentinel mapping", () => {
		it("passes the space sentinel as value when ctx.value is empty string (matched option)", () => {
			render(selectWidget(makeCtx({ value: "" })));
			// "" is in enum → matched; toRadix("") = " "
			expect(screen.getByTestId("select")).toHaveAttribute(
				"data-value",
				EMPTY_SENTINEL,
			);
		});

		it("passes the actual value for non-empty matched options", () => {
			render(selectWidget(makeCtx({ value: "open" })));
			expect(screen.getByTestId("select")).toHaveAttribute(
				"data-value",
				"open",
			);
		});
	});

	describe("unmatched value", () => {
		it("passes value directly when it does not match any option", () => {
			render(selectWidget(makeCtx({ value: "unknown" })));
			expect(screen.getByTestId("select")).toHaveAttribute(
				"data-value",
				"unknown",
			);
		});

		it("renders an unmapped fallback SelectItem for unmatched non-empty value", () => {
			render(selectWidget(makeCtx({ value: "unknown" })));
			const items = screen.getAllByTestId("select-item");
			const unmapped = items.find((el) =>
				el.textContent?.includes("(unmapped)"),
			);
			expect(unmapped).toBeInTheDocument();
		});

		it("does not render unmapped item when value matches an option", () => {
			render(selectWidget(makeCtx({ value: "open" })));
			const items = screen.queryAllByTestId("select-item");
			expect(items.some((el) => el.textContent?.includes("(unmapped)"))).toBe(
				false,
			);
		});

		it("passes undefined as value (shows placeholder) for unmatched empty string", () => {
			render(
				selectWidget(
					makeCtx({
						schema: { type: "string", enum: ["open", "closed"] },
						value: "",
					}),
				),
			);
			// "" not in ["open","closed"] → !matched && !currentValue → value=undefined → data-value=""
			expect(screen.getByTestId("select")).toHaveAttribute("data-value", "");
		});
	});

	describe("onValueChange handling", () => {
		it("ignores onValueChange('') to prevent Radix spurious reset", async () => {
			const setValue = vi.fn();
			render(selectWidget(makeCtx({ setValue })));
			await userEvent.click(screen.getByTestId("fire-empty"));
			expect(setValue).not.toHaveBeenCalled();
		});

		it("calls ctx.setValue('') when sentinel ' ' is selected (fromRadix)", async () => {
			const setValue = vi.fn();
			render(selectWidget(makeCtx({ setValue })));
			await userEvent.click(screen.getByTestId("fire-sentinel"));
			expect(setValue).toHaveBeenCalledWith("");
		});

		it("calls ctx.setValue with the raw option value for regular options", async () => {
			const setValue = vi.fn();
			render(selectWidget(makeCtx({ setValue })));
			await userEvent.click(screen.getByTestId("fire-option"));
			expect(setValue).toHaveBeenCalledWith("opt1");
		});

		it("keeps a numeric enum value's type", async () => {
			const setValue = vi.fn();
			render(
				selectWidget(
					makeCtx({
						schema: { type: "integer", enum: [1, 2, 3] },
						value: 1,
						setValue,
					}),
				),
			);
			await userEvent.click(screen.getByTestId("fire-two"));
			expect(setValue).toHaveBeenCalledWith(2);
		});

		it("keeps a numeric oneOf const's type", async () => {
			const setValue = vi.fn();
			render(
				selectWidget(
					makeCtx({
						schema: {
							type: "integer",
							oneOf: [
								{ const: 1, title: "One" },
								{ const: 2, title: "Two" },
							],
						},
						value: 1,
						setValue,
					}),
				),
			);
			await userEvent.click(screen.getByTestId("fire-two"));
			expect(setValue).toHaveBeenCalledWith(2);
		});
	});

	describe("options rendering", () => {
		it("renders one SelectItem per enum option", () => {
			render(selectWidget(makeCtx()));
			// 3 options in schema.enum = ["", "open", "closed"]
			expect(
				screen.getAllByTestId("select-item").length,
			).toBeGreaterThanOrEqual(3);
		});

		it("renders options with toRadix-mapped values (empty string → sentinel)", () => {
			render(selectWidget(makeCtx()));
			const items = screen.getAllByTestId("select-item");
			const sentinelItem = items.find(
				(el) => el.dataset.value === EMPTY_SENTINEL,
			);
			expect(sentinelItem).toBeInTheDocument();
		});
	});

	describe("disabled", () => {
		it("disables when ui:disabled is true", () => {
			render(selectWidget(makeCtx({ ui: { "ui:disabled": true } })));
			expect(screen.getByTestId("select")).toHaveAttribute(
				"data-disabled",
				"true",
			);
		});
	});

	describe("readOnly", () => {
		it("renders the selected option label as read-only text instead of a select", () => {
			render(
				selectWidget(makeCtx({ value: "open", ui: { "ui:readonly": true } })),
			);
			// The interactive select isn't rendered when read-only…
			expect(screen.queryByTestId("select")).not.toBeInTheDocument();
			// …the selected option label shows as a read-only value.
			const value = document.querySelector(".ds-form__readonly-value");
			expect(value).toHaveAttribute("data-readonly", "true");
			expect((value as HTMLInputElement)?.value).toBe("open");
		});

		it("prefers displayValue for the read-only label when present", () => {
			render(
				selectWidget(
					makeCtx({
						value: "open",
						displayValue: "Open ticket",
						// displayValue wins only when the value isn't a known option, so
						// use a value outside the enum here.
						schema: { type: "string", enum: ["closed"] },
						ui: { "ui:readonly": true },
					}),
				),
			);
			expect(
				(document.querySelector(".ds-form__readonly-value") as HTMLInputElement)
					?.value,
			).toBe("Open ticket");
		});
	});

	describe("placeholder", () => {
		it("passes placeholder from ui:placeholder to SelectValue", () => {
			render(selectWidget(makeCtx({ ui: { "ui:placeholder": "Pick one…" } })));
			expect(screen.getByTestId("select-value")).toHaveAttribute(
				"data-placeholder",
				"Pick one…",
			);
		});
	});

	describe("label", () => {
		it("renders FieldWrapper label from schema.title", () => {
			render(
				selectWidget(
					makeCtx({
						schema: { type: "string", title: "Status", enum: ["a"] },
					}),
				),
			);
			expect(document.querySelector(".ds-form__label")?.textContent).toContain(
				"Status",
			);
		});
	});

	describe("required", () => {
		it("marks the trigger aria-required when required and editable", () => {
			render(selectWidget(makeCtx({ required: true })));
			expect(screen.getByTestId("select-trigger")).toHaveAttribute(
				"aria-required",
				"true",
			);
		});

		it("omits aria-required when not required", () => {
			render(selectWidget(makeCtx({ required: false })));
			expect(screen.getByTestId("select-trigger")).not.toHaveAttribute(
				"aria-required",
			);
		});

		it("degrades to ReadOnlyValue (no select trigger) on a read-only field", () => {
			render(
				selectWidget(makeCtx({ required: true, ui: { "ui:readonly": true } })),
			);
			// Read-only select degrades to a plain readonly input; no trigger rendered.
			expect(screen.queryByTestId("select-trigger")).toBeNull();
			expect(screen.getByRole("textbox")).toBeInTheDocument();
		});
	});

	describe("dependent choice — live option reporting", () => {
		beforeEach(() => {
			vi.mocked(fetchChoiceData).mockReset();
		});

		const dependentSchema = {
			type: "string",
			oneOf: [
				{ const: "lan", title: "LAN" },
				{ const: "wan", title: "WAN" },
			],
			"x-snc-dependent": { field: "category" },
		} as unknown as WidgetContext["schema"];

		const newChoices: Option[] = [
			{ value: "disk", label: "Disk" },
			{ value: "printer", label: "Printer" },
		];

		function formCtx(data: Record<string, unknown>): FormContextValue {
			return {
				schema: { type: "object" },
				ui: {},
				data,
				displayValues: {},
				setValue: vi.fn(),
				table: "incident",
				sysId: "rec1",
			};
		}

		it("reports the live-refetched options via ctx.setOptions once the controlling field changes", async () => {
			const setOptions = vi.fn();
			vi.mocked(fetchChoiceData).mockResolvedValue(newChoices);
			const ctx = makeCtx({
				name: "subcategory",
				schema: dependentSchema,
				value: "lan",
				setOptions,
			});

			const { rerender } = render(
				<FormContext.Provider value={formCtx({ category: "network" })}>
					{selectWidget(ctx)}
				</FormContext.Provider>,
			);
			rerender(
				<FormContext.Provider value={formCtx({ category: "hardware" })}>
					{selectWidget(ctx)}
				</FormContext.Provider>,
			);

			await waitFor(() =>
				expect(setOptions).toHaveBeenLastCalledWith(newChoices),
			);
		});

		it("never reports options for a non-dependent choice field", async () => {
			const setOptions = vi.fn();
			const ctx = makeCtx({ setOptions });

			render(
				<FormContext.Provider value={formCtx({})}>
					{selectWidget(ctx)}
				</FormContext.Provider>,
			);
			await waitFor(() =>
				expect(screen.getByTestId("select")).toBeInTheDocument(),
			);
			expect(setOptions).not.toHaveBeenCalled();
			expect(fetchChoiceData).not.toHaveBeenCalled();
		});
	});
});
