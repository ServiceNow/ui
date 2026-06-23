import type { WidgetContext } from "@servicenow/core-components";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { extraHtmlAttrs, FieldWrapper, withHintTooltip } from "./FieldWrapper";

function makeCtx(overrides: Partial<WidgetContext> = {}): WidgetContext {
	return {
		name: "testfield",
		schema: { type: "string", title: "Test Field" },
		value: "",
		setValue: () => {},
		...overrides,
	} as unknown as WidgetContext;
}

describe("extraHtmlAttrs", () => {
	it("returns empty attrs when ui is undefined", () => {
		const { extraClass, attrs } = extraHtmlAttrs(undefined);
		expect(extraClass).toBeUndefined();
		expect(attrs).toEqual({});
	});

	it("strips keys prefixed with ui:", () => {
		const { attrs } = extraHtmlAttrs({
			"ui:widget": "text",
			"ui:readonly": true,
		});
		expect(attrs).not.toHaveProperty("ui:widget");
		expect(attrs).not.toHaveProperty("ui:readonly");
	});

	it("extracts extraClass from class key", () => {
		const { extraClass, attrs } = extraHtmlAttrs({ class: "my-class" });
		expect(extraClass).toBe("my-class");
		expect(attrs).not.toHaveProperty("class");
	});

	it("extracts extraClass from className key", () => {
		const { extraClass } = extraHtmlAttrs({ className: "another-class" });
		expect(extraClass).toBe("another-class");
	});

	it("passes non-ui: non-class keys through as attrs", () => {
		const { attrs } = extraHtmlAttrs({ "data-testid": "field", rows: 3 });
		expect(attrs).toEqual({ "data-testid": "field", rows: 3 });
	});
});

describe("withHintTooltip", () => {
	it("returns the element unchanged when hint is falsy", () => {
		const el = <div data-testid="inner">content</div>;
		const result = withHintTooltip("", el);
		render(result);
		expect(screen.getByTestId("inner")).toBeInTheDocument();
		expect(document.querySelector("[data-radix-tooltip-trigger]")).toBeNull();
	});

	it("wraps the element in a tooltip when hint is provided", () => {
		const el = <div data-testid="inner">content</div>;
		const result = withHintTooltip("Helpful hint", el);
		render(result);
		expect(screen.getByTestId("inner")).toBeInTheDocument();
	});
});

describe("FieldWrapper", () => {
	describe("wrapper element", () => {
		it("applies ui-form__field class", () => {
			const { container } = render(
				<FieldWrapper ctx={makeCtx()}>
					<input />
				</FieldWrapper>,
			);
			expect(container.querySelector(".ui-form__field")).toBeInTheDocument();
		});

		it("sets data-field attribute from ctx.name", () => {
			const { container } = render(
				<FieldWrapper ctx={makeCtx({ name: "short_description" })}>
					<input />
				</FieldWrapper>,
			);
			expect(
				container.querySelector('[data-field="short_description"]'),
			).toBeInTheDocument();
		});

		it("appends modifier class when modifier prop is set", () => {
			const { container } = render(
				<FieldWrapper ctx={makeCtx()} modifier="wide">
					<input />
				</FieldWrapper>,
			);
			expect(
				container.querySelector(".ui-form__field--wide"),
			).toBeInTheDocument();
		});

		it("merges extraClass from ui", () => {
			const { container } = render(
				<FieldWrapper ctx={makeCtx({ ui: { class: "custom" } } as never)}>
					<input />
				</FieldWrapper>,
			);
			expect(container.querySelector(".custom")).toBeInTheDocument();
		});

		it("forwards extra html attrs to the wrapper div", () => {
			const { container } = render(
				<FieldWrapper ctx={makeCtx({ ui: { "data-region": "main" } } as never)}>
					<input />
				</FieldWrapper>,
			);
			expect(
				container.querySelector('[data-region="main"]'),
			).toBeInTheDocument();
		});
	});

	describe("label", () => {
		it("renders a label by default", () => {
			render(
				<FieldWrapper ctx={makeCtx()}>
					<input />
				</FieldWrapper>,
			);
			expect(document.querySelector(".ui-form__label")).toBeInTheDocument();
		});

		it("does not render a label when showLabel is false", () => {
			render(
				<FieldWrapper ctx={makeCtx()} showLabel={false}>
					<input />
				</FieldWrapper>,
			);
			expect(document.querySelector(".ui-form__label")).toBeNull();
		});

		it("renders <legend> when labelTag is legend", () => {
			const { container } = render(
				<FieldWrapper ctx={makeCtx()} labelTag="legend">
					<input />
				</FieldWrapper>,
			);
			expect(
				container.querySelector("legend.ui-form__label"),
			).toBeInTheDocument();
		});

		it("applies required class when ctx.required is true", () => {
			render(
				<FieldWrapper ctx={makeCtx({ required: true })}>
					<input />
				</FieldWrapper>,
			);
			expect(
				document.querySelector(".ui-form__label--required"),
			).toBeInTheDocument();
		});

		it("renders the required marker when ctx.required is true", () => {
			render(
				<FieldWrapper ctx={makeCtx({ required: true })}>
					<input />
				</FieldWrapper>,
			);
			expect(
				document.querySelector(".ui-form__required-marker"),
			).toBeInTheDocument();
		});

		it("does not render the required marker when ctx.required is false", () => {
			render(
				<FieldWrapper ctx={makeCtx({ required: false })}>
					<input />
				</FieldWrapper>,
			);
			expect(document.querySelector(".ui-form__required-marker")).toBeNull();
		});

		it("omits the required marker for a read-only field", () => {
			render(
				<FieldWrapper
					ctx={makeCtx({ required: true, ui: { "ui:readonly": true } })}
				>
					<input />
				</FieldWrapper>,
			);
			expect(document.querySelector(".ui-form__required-marker")).toBeNull();
			expect(document.querySelector(".ui-form__label--required")).toBeNull();
		});

		it("omits the required marker for a disabled field", () => {
			render(
				<FieldWrapper
					ctx={makeCtx({ required: true, ui: { "ui:disabled": true } })}
				>
					<input />
				</FieldWrapper>,
			);
			expect(document.querySelector(".ui-form__required-marker")).toBeNull();
		});

		it("omits the required marker when schema is readOnly", () => {
			render(
				<FieldWrapper
					ctx={makeCtx({
						required: true,
						schema: { type: "string", readOnly: true },
					})}
				>
					<input />
				</FieldWrapper>,
			);
			expect(document.querySelector(".ui-form__required-marker")).toBeNull();
		});

		it("omits the required marker in display mode", () => {
			render(
				<FieldWrapper
					ctx={makeCtx({ required: true, ui: { "ui:displaymode": "display" } })}
				>
					<input />
				</FieldWrapper>,
			);
			expect(document.querySelector(".ui-form__required-marker")).toBeNull();
		});
	});

	describe("children", () => {
		it("renders children inside the wrapper", () => {
			render(
				<FieldWrapper ctx={makeCtx()}>
					<input data-testid="the-input" />
				</FieldWrapper>,
			);
			expect(screen.getByTestId("the-input")).toBeInTheDocument();
		});
	});
});
