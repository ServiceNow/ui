import type { WidgetContext } from "@servicenow/core-components";
import { fireEvent, render, screen } from "@testing-library/react";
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

	describe("disabled / readOnly", () => {
		it("sets readOnly via ui:readonly", () => {
			render(numberWidget(makeCtx({ ui: { "ui:readonly": true } })));
			expect(screen.getByRole("spinbutton")).toHaveAttribute("readonly");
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
