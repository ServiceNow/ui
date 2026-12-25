import type { WidgetContext } from "@servicenow/ui-sdk";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { numberWidget } from "./Number";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "amount",
		schema: { type: "number" },
		value: undefined,
		setValue: vi.fn(),
		...overrides,
	};
}

describe("numberWidget", () => {
	describe("step calculation", () => {
		it("uses multipleOf as step when defined", () => {
			render(
				numberWidget(makeCtx({ schema: { type: "number", multipleOf: 0.01 } })),
			);
			expect(screen.getByRole("spinbutton")).toHaveAttribute("step", "0.01");
		});

		it("uses step=1 for integer type without multipleOf", () => {
			render(numberWidget(makeCtx({ schema: { type: "integer" } })));
			expect(screen.getByRole("spinbutton")).toHaveAttribute("step", "1");
		});

		it("uses step=any for number type without multipleOf", () => {
			render(numberWidget(makeCtx({ schema: { type: "number" } })));
			expect(screen.getByRole("spinbutton")).toHaveAttribute("step", "any");
		});
	});

	describe("value display", () => {
		it("shows empty string when value is null", () => {
			render(numberWidget(makeCtx({ value: null as unknown as undefined })));
			expect(screen.getByRole("spinbutton")).toHaveValue(null);
		});

		it("shows empty string when value is undefined", () => {
			render(numberWidget(makeCtx({ value: undefined })));
			expect(screen.getByRole("spinbutton")).toHaveValue(null);
		});

		it("shows numeric value as string", () => {
			render(numberWidget(makeCtx({ value: 42 })));
			expect(screen.getByRole("spinbutton")).toHaveValue(42);
		});
	});

	describe("min / max", () => {
		it("forwards min from schema.minimum", () => {
			render(numberWidget(makeCtx({ schema: { type: "number", minimum: 0 } })));
			expect(screen.getByRole("spinbutton")).toHaveAttribute("min", "0");
		});

		it("forwards max from schema.maximum", () => {
			render(
				numberWidget(makeCtx({ schema: { type: "number", maximum: 100 } })),
			);
			expect(screen.getByRole("spinbutton")).toHaveAttribute("max", "100");
		});

		it("omits min/max when not in schema", () => {
			render(numberWidget(makeCtx()));
			expect(screen.getByRole("spinbutton")).not.toHaveAttribute("min");
			expect(screen.getByRole("spinbutton")).not.toHaveAttribute("max");
		});
	});

	describe("onChange parsing", () => {
		it("calls setValue(undefined) for empty string", () => {
			const setValue = vi.fn();
			render(numberWidget(makeCtx({ setValue, value: 5 })));
			fireEvent.change(screen.getByRole("spinbutton"), {
				target: { value: "" },
			});
			expect(setValue).toHaveBeenCalledWith(undefined);
		});

		it("calls setValue with parsed integer for integer type", () => {
			const setValue = vi.fn();
			render(numberWidget(makeCtx({ setValue, schema: { type: "integer" } })));
			fireEvent.change(screen.getByRole("spinbutton"), {
				target: { value: "42" },
			});
			expect(setValue).toHaveBeenCalledWith(42);
		});

		it("keeps an integer field's fraction, so validation can reject it", () => {
			const setValue = vi.fn();
			render(numberWidget(makeCtx({ setValue, schema: { type: "integer" } })));
			const input = screen.getByRole("spinbutton");
			fireEvent.change(input, { target: { value: "1.5" } });
			expect(setValue).toHaveBeenLastCalledWith(1.5);
			fireEvent.change(input, { target: { value: "1e3" } });
			expect(setValue).toHaveBeenLastCalledWith(1000);
		});

		it("calls setValue once per edit, though onInput and onChange both run", () => {
			const setValue = vi.fn();
			render(numberWidget(makeCtx({ setValue, schema: { type: "number" } })));
			fireEvent.input(screen.getByRole("spinbutton"), {
				target: { value: "5" },
			});
			expect(setValue).toHaveBeenCalledTimes(1);
			expect(setValue).toHaveBeenCalledWith(5);
		});

		it("calls setValue with parsed float for number type", () => {
			const setValue = vi.fn();
			render(numberWidget(makeCtx({ setValue, schema: { type: "number" } })));
			fireEvent.change(screen.getByRole("spinbutton"), {
				target: { value: "3.14" },
			});
			expect(setValue).toHaveBeenCalledWith(3.14);
		});

		it("calls setValue(undefined) when input is cleared on a number field with a prior value", () => {
			// jsdom sanitizes non-numeric strings on number inputs to "".
			// To trigger onChange, start with a non-empty value so the value
			// actually changes from something to "".
			const setValue = vi.fn();
			render(
				numberWidget(
					makeCtx({ setValue, value: 5, schema: { type: "number" } }),
				),
			);
			fireEvent.change(screen.getByRole("spinbutton"), {
				target: { value: "" },
			});
			expect(setValue).toHaveBeenCalledWith(undefined);
		});
	});

	describe("typing a decimal", () => {
		// The widget is controlled by the stored number, which has no trailing zero.
		function Harness({ initial }: { initial?: number }) {
			const [value, setValue] = useState<unknown>(initial);
			return (
				<>
					{numberWidget(makeCtx({ value, setValue: (v) => setValue(v) }))}
					<output data-testid="stored">{String(value)}</output>
				</>
			);
		}
		const type = (text: string) =>
			fireEvent.change(screen.getByRole("spinbutton"), {
				target: { value: text },
			});

		it("keeps a trailing zero after the decimal point", () => {
			render(<Harness />);
			type("1");
			type("1.0");
			expect(screen.getByRole("spinbutton")).toHaveValue(1);
			expect((screen.getByRole("spinbutton") as HTMLInputElement).value).toBe(
				"1.0",
			);
			type("1.05");
			expect((screen.getByRole("spinbutton") as HTMLInputElement).value).toBe(
				"1.05",
			);
			expect(screen.getByTestId("stored")).toHaveTextContent("1.05");
		});

		it("keeps zeros in 0.007", () => {
			render(<Harness />);
			for (const t of ["0", "0.0", "0.00", "0.007"]) type(t);
			expect((screen.getByRole("spinbutton") as HTMLInputElement).value).toBe(
				"0.007",
			);
			expect(screen.getByTestId("stored")).toHaveTextContent("0.007");
		});

		it("lets a value set from outside replace the typed text for good", () => {
			function Outside() {
				const [value, setValue] = useState<unknown>(undefined);
				return (
					<>
						{numberWidget(makeCtx({ value, setValue: (v) => setValue(v) }))}
						<button type="button" onClick={() => setValue(42)}>
							Set 42
						</button>
						<button type="button" onClick={() => setValue(1)}>
							Set 1
						</button>
					</>
				);
			}
			render(<Outside />);
			const input = screen.getByRole("spinbutton") as HTMLInputElement;
			type("1.0");
			expect(input.value).toBe("1.0");
			fireEvent.click(screen.getByRole("button", { name: "Set 42" }));
			expect(input.value).toBe("42");
			fireEvent.click(screen.getByRole("button", { name: "Set 1" }));
			expect(input.value).toBe("1");
		});

		it("stores NaN when the browser can't read the text as a number", () => {
			render(<Harness initial={5} />);
			const input = screen.getByRole("spinbutton") as HTMLInputElement;
			// jsdom doesn't compute badInput, so stub it.
			Object.defineProperty(input, "validity", {
				configurable: true,
				get: () => ({ badInput: true }),
			});
			fireEvent.change(input, { target: { value: "" } });
			expect(screen.getByTestId("stored")).toHaveTextContent("NaN");
			expect(input.value).toBe("");
		});

		it("flags `-` typed into an empty field, then clears the flag when erased", () => {
			render(<Harness />);
			const input = screen.getByRole("spinbutton") as HTMLInputElement;
			let badInput = true;
			Object.defineProperty(input, "validity", {
				configurable: true,
				get: () => ({ badInput }),
			});
			// The value stays "", so only an input event reports it.
			fireEvent.input(input, { target: { value: "" } });
			expect(screen.getByTestId("stored")).toHaveTextContent("NaN");
			badInput = false;
			fireEvent.input(input, { target: { value: "" } });
			expect(screen.getByTestId("stored")).toHaveTextContent("undefined");
		});

		it("clears the field and stores undefined", () => {
			render(<Harness initial={5} />);
			type("");
			expect((screen.getByRole("spinbutton") as HTMLInputElement).value).toBe(
				"",
			);
			expect(screen.getByTestId("stored")).toHaveTextContent("undefined");
		});
	});

	describe("disabled / readOnly", () => {
		const readOnly = { "ui:readonly": true };

		it.each([
			[123213, "123,213"],
			[1234.5, "1.234,50"],
			[-1234567, "-1 234 567"],
			[1234567, "1'234'567"],
			[123213, "1,23,213"],
		])("shows %s read-only as the display value %s", (value, displayValue) => {
			render(numberWidget(makeCtx({ ui: readOnly, value, displayValue })));
			const input = screen.getByRole("textbox");
			expect(input).toHaveAttribute("readonly");
			expect(input).toHaveValue(displayValue);
		});

		it("formats a field the schema marks read-only", () => {
			render(
				numberWidget(
					makeCtx({
						schema: { type: "integer", readOnly: true },
						value: 123213,
						displayValue: "123,213",
					}),
				),
			);
			expect(screen.getByRole("textbox")).toHaveValue("123,213");
		});

		it.each([
			["no display value", 42, undefined, 42],
			["a stale display value", 5, "1,000", 5],
			["a cleared value", undefined, "1,000", null],
		])("keeps the number input with %s", (_, value, displayValue, shown) => {
			render(numberWidget(makeCtx({ ui: readOnly, value, displayValue })));
			const input = screen.getByRole("spinbutton");
			expect(input).toHaveAttribute("readonly");
			expect(input).toHaveValue(shown);
		});

		it("drops a display value that an edit made stale, even if it reads as the new value", () => {
			const ctx = { ui: readOnly, displayValue: "1,000" };
			const { rerender } = render(
				numberWidget(makeCtx({ ...ctx, value: 1000 })),
			);
			expect(screen.getByRole("textbox")).toHaveValue("1,000");
			rerender(numberWidget(makeCtx({ ...ctx, value: 1 })));
			expect(screen.getByRole("spinbutton")).toHaveValue(1);
			rerender(
				numberWidget(makeCtx({ ui: readOnly, value: 1, displayValue: "1" })),
			);
			expect(screen.getByRole("textbox")).toHaveValue("1");
		});

		it.each([
			["9007199254740993", "9,007,199,254,740,992"],
			["9007199254740992", "9,007,199,254,740,993"],
		])("keeps the number input when %s does not match %s", (value, displayValue) => {
			render(numberWidget(makeCtx({ ui: readOnly, value, displayValue })));
			expect(screen.getByRole("spinbutton")).toHaveAttribute("readonly");
		});

		it.each([
			["9007199254740992", "9,007,199,254,740,992.00"],
			[9007199254740992, "9.007.199.254.740.992,00"],
		])("formats %s with the zero-padded display value %s", (value, displayValue) => {
			render(numberWidget(makeCtx({ ui: readOnly, value, displayValue })));
			expect(screen.getByRole("textbox")).toHaveValue(displayValue);
		});

		it("formats a long integer that matches its display value", () => {
			render(
				numberWidget(
					makeCtx({
						ui: readOnly,
						value: "9007199254740993",
						displayValue: "9,007,199,254,740,993",
					}),
				),
			);
			expect(screen.getByRole("textbox")).toHaveValue("9,007,199,254,740,993");
		});

		it("keeps the same input, and its focus, when it turns read-only", () => {
			const ctx = { value: 123213, displayValue: "123,213" };
			const { rerender } = render(numberWidget(makeCtx(ctx)));
			const input = screen.getByRole("spinbutton");
			input.focus();
			rerender(numberWidget(makeCtx({ ...ctx, ui: readOnly })));
			expect(screen.getByRole("textbox")).toBe(input);
			expect(input).toHaveFocus();
			rerender(numberWidget(makeCtx(ctx)));
			expect(screen.getByRole("spinbutton")).toBe(input);
			expect(input).toHaveValue(123213);
		});

		it("sets disabled via ui:disabled", () => {
			render(numberWidget(makeCtx({ ui: { "ui:disabled": true } })));
			expect(screen.getByRole("spinbutton")).toBeDisabled();
		});
	});

	describe("required", () => {
		it("sets required attribute when ctx.required is true", () => {
			render(numberWidget(makeCtx({ required: true })));
			expect(screen.getByRole("spinbutton")).toHaveAttribute("required");
		});
	});
});
