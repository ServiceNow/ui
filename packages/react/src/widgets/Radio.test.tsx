import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return { ...actual, fetchChoiceData: vi.fn() };
});

import {
	fetchChoiceData,
	type Option,
	type WidgetContext,
} from "@servicenow/ui-sdk";
import { FormContext, type FormContextValue } from "../components/FormContext";
import { radioWidget } from "./Radio";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "priority",
		schema: {
			type: "string",
			enum: ["low", "medium", "high"],
		},
		value: "",
		setValue: vi.fn(),
		...overrides,
	};
}

describe("radioWidget", () => {
	describe("structure", () => {
		it("renders a fieldset element", () => {
			render(radioWidget(makeCtx()));
			expect(screen.getByRole("group")).toBeInTheDocument();
		});

		it("renders a legend with the label", () => {
			render(
				radioWidget(
					makeCtx({
						schema: { type: "string", enum: ["a"], title: "Priority Level" },
					}),
				),
			);
			// legend has no ARIA role, query by class
			const legend = document.querySelector(".ds-form__label");
			expect(legend?.tagName).toBe("LEGEND");
			expect(legend?.textContent).toContain("Priority Level");
		});

		it("falls back to ctx.name for the legend text", () => {
			render(radioWidget(makeCtx({ name: "status" })));
			const legend = document.querySelector(".ds-form__label");
			expect(legend?.textContent).toContain("status");
		});
	});

	describe("required", () => {
		it("adds required marker to legend when ctx.required is true", () => {
			render(radioWidget(makeCtx({ required: true })));
			expect(
				document.querySelector(".ds-form__required-marker"),
			).toBeInTheDocument();
		});

		it("applies ds-form__label--required class to legend", () => {
			render(radioWidget(makeCtx({ required: true })));
			expect(
				document.querySelector(".ds-form__label--required"),
			).toBeInTheDocument();
		});

		it("does not show required marker when ctx.required is false", () => {
			render(radioWidget(makeCtx({ required: false })));
			expect(document.querySelector(".ds-form__required-marker")).toBeNull();
		});

		it("marks the group aria-required when required and editable", () => {
			render(radioWidget(makeCtx({ required: true })));
			expect(screen.getByRole("radiogroup")).toHaveAttribute(
				"aria-required",
				"true",
			);
		});

		it("degrades to ReadOnlyValue (no radiogroup) on a read-only field", () => {
			render(
				radioWidget(makeCtx({ required: true, ui: { "ui:readonly": true } })),
			);
			// Read-only radio has no native read-only state; it renders a plain
			// readonly input instead, so no radiogroup or required marker is present.
			expect(document.querySelector(".ds-form__required-marker")).toBeNull();
			expect(screen.queryByRole("radiogroup")).toBeNull();
			expect(screen.getByRole("textbox")).toBeInTheDocument();
		});
	});

	describe("options", () => {
		it("renders one radio button per enum option", () => {
			render(radioWidget(makeCtx()));
			// enum: ["low", "medium", "high"]
			expect(screen.getAllByRole("radio")).toHaveLength(3);
		});

		it("filters out empty-string options", () => {
			render(
				radioWidget(
					makeCtx({
						schema: { type: "string", enum: ["", "yes", "no"] },
					}),
				),
			);
			// "" is filtered → 2 options remain
			expect(screen.getAllByRole("radio")).toHaveLength(2);
		});

		it("renders option labels", () => {
			render(radioWidget(makeCtx()));
			expect(screen.getByText("low")).toBeInTheDocument();
			expect(screen.getByText("medium")).toBeInTheDocument();
			expect(screen.getByText("high")).toBeInTheDocument();
		});

		it("marks the option matching ctx.value as checked via aria-checked", () => {
			// Radix renders radio items as <button role="radio">, not <input type="radio">.
			// aria-checked reflects the checked state.
			render(radioWidget(makeCtx({ value: "medium" })));
			const medium = screen.getByRole("radio", { name: "medium" });
			expect(medium).toHaveAttribute("aria-checked", "true");
		});

		it("leaves non-matching options unchecked", () => {
			render(radioWidget(makeCtx({ value: "medium" })));
			expect(screen.getByRole("radio", { name: "low" })).toHaveAttribute(
				"aria-checked",
				"false",
			);
			expect(screen.getByRole("radio", { name: "high" })).toHaveAttribute(
				"aria-checked",
				"false",
			);
		});
	});

	describe("onValueChange", () => {
		it("calls ctx.setValue when a radio option is selected", async () => {
			const setValue = vi.fn();
			render(radioWidget(makeCtx({ setValue })));
			await userEvent.click(screen.getByRole("radio", { name: "high" }));
			expect(setValue).toHaveBeenCalledWith("high");
		});
		it("keeps a numeric enum value's type", async () => {
			const setValue = vi.fn();
			render(
				radioWidget(
					makeCtx({ schema: { type: "integer", enum: [1, 2, 3] }, setValue }),
				),
			);
			await userEvent.click(screen.getByRole("radio", { name: "2" }));
			expect(setValue).toHaveBeenCalledWith(2);
		});
	});

	describe("disabled", () => {
		it("disables all radio buttons when ui:disabled is true", () => {
			render(radioWidget(makeCtx({ ui: { "ui:disabled": true } })));
			for (const radio of screen.getAllByRole("radio")) {
				expect(radio).toBeDisabled();
			}
		});
	});

	describe("readOnly", () => {
		it("renders the selected option label as read-only text instead of radios", () => {
			render(
				radioWidget(makeCtx({ value: "medium", ui: { "ui:readonly": true } })),
			);
			// No interactive radios are rendered…
			expect(screen.queryAllByRole("radio")).toHaveLength(0);
			// …the selected option's label shows as a read-only value.
			const value = document.querySelector(".ds-form__readonly-value");
			expect(value).toHaveAttribute("data-readonly", "true");
			expect((value as HTMLInputElement)?.value).toBe("medium");
		});

		it("shows an em dash when read-only with no value", () => {
			render(radioWidget(makeCtx({ value: "", ui: { "ui:readonly": true } })));
			expect(
				(document.querySelector(".ds-form__readonly-value") as HTMLInputElement)
					?.value,
			).toBe("—");
		});

		it("omits the required marker when read-only", () => {
			render(
				radioWidget(makeCtx({ required: true, ui: { "ui:readonly": true } })),
			);
			expect(document.querySelector(".ds-form__required-marker")).toBeNull();
		});
	});

	describe("wrapper", () => {
		it("applies ds-form__field--radio modifier", () => {
			const { container } = render(radioWidget(makeCtx()));
			expect(
				container.querySelector(".ds-form__field--radio"),
			).toBeInTheDocument();
		});

		it("applies extra class from ctx.ui.class", () => {
			const { container } = render(
				radioWidget(makeCtx({ ui: { class: "my-radio-class" } })),
			);
			expect(container.querySelector(".my-radio-class")).toBeInTheDocument();
		});

		it("sets data-field attribute to ctx.name", () => {
			const { container } = render(radioWidget(makeCtx({ name: "choice" })));
			expect(
				container.querySelector("[data-field='choice']"),
			).toBeInTheDocument();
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
					{radioWidget(ctx)}
				</FormContext.Provider>,
			);
			rerender(
				<FormContext.Provider value={formCtx({ category: "hardware" })}>
					{radioWidget(ctx)}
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
					{radioWidget(ctx)}
				</FormContext.Provider>,
			);
			await waitFor(() =>
				expect(screen.getByRole("radiogroup")).toBeInTheDocument(),
			);
			expect(setOptions).not.toHaveBeenCalled();
			expect(fetchChoiceData).not.toHaveBeenCalled();
		});
	});
});
