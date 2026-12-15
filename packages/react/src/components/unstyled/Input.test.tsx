import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { FieldA11yContext } from "./FieldWrapper";
import { Field, Input } from "./Input";

describe("Input", () => {
	describe("base class", () => {
		it("always applies ds-input", () => {
			render(<Input />);
			expect(screen.getByRole("textbox")).toHaveClass("ds-input");
		});
	});

	describe("invalid", () => {
		it("does not set aria-invalid by default", () => {
			render(<Input />);
			expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
		});

		it("sets aria-invalid when invalid is true", () => {
			render(<Input invalid />);
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});

		it("does not set aria-invalid when invalid is false", () => {
			render(<Input invalid={false} />);
			expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
		});
	});

	describe("size", () => {
		it("defaults to md", () => {
			render(<Input />);
			expect(screen.getByRole("textbox")).toHaveClass("ds-input--md");
		});

		it.each([
			"xs",
			"sm",
			"md",
			"lg",
		] as const)("applies %s size class", (size) => {
			render(<Input size={size} />);
			expect(screen.getByRole("textbox")).toHaveClass(`ds-input--${size}`);
		});

		it("does not set the native size attribute", () => {
			render(<Input size="lg" />);
			expect(screen.getByRole("textbox")).not.toHaveAttribute("size");
		});
	});

	describe("no affixes", () => {
		it("renders bare input without wrapper span", () => {
			const { container } = render(<Input />);
			expect(container.querySelector(".ds-input-wrap")).toBeNull();
		});
	});

	describe("startIcon", () => {
		it("wraps input in ds-input-wrap", () => {
			const { container } = render(<Input startIcon={<span>$</span>} />);
			expect(container.querySelector(".ds-input-wrap")).toBeInTheDocument();
		});

		it("renders leading affix span", () => {
			const { container } = render(
				<Input startIcon={<span data-testid="lead">$</span>} />,
			);
			const affix = container.querySelector(".ds-input-wrap__affix--leading");
			expect(affix).toBeInTheDocument();
			expect(affix).toContainElement(screen.getByTestId("lead"));
		});

		it("does not render trailing affix span", () => {
			const { container } = render(<Input startIcon={<span>$</span>} />);
			expect(
				container.querySelector(".ds-input-wrap__affix--trailing"),
			).toBeNull();
		});
	});

	describe("endIcon", () => {
		it("wraps input in ds-input-wrap", () => {
			const { container } = render(<Input endIcon={<span>kg</span>} />);
			expect(container.querySelector(".ds-input-wrap")).toBeInTheDocument();
		});

		it("renders trailing affix span", () => {
			const { container } = render(
				<Input endIcon={<span data-testid="trail">kg</span>} />,
			);
			const affix = container.querySelector(".ds-input-wrap__affix--trailing");
			expect(affix).toBeInTheDocument();
			expect(affix).toContainElement(screen.getByTestId("trail"));
		});

		it("does not render leading affix span", () => {
			const { container } = render(<Input endIcon={<span>kg</span>} />);
			expect(
				container.querySelector(".ds-input-wrap__affix--leading"),
			).toBeNull();
		});
	});

	describe("endAction", () => {
		it("wraps the input and renders the action in its own slot", () => {
			const { container } = render(
				<Input endAction={<button type="button">Ask AI</button>} />,
			);
			const wrap = container.querySelector(".ds-input-wrap");
			const slot = container.querySelector(".ds-input-wrap__action");
			expect(wrap).toHaveClass("ds-input-wrap--action");
			expect(slot).toContainElement(screen.getByRole("button"));
			expect(slot).not.toHaveClass("ds-input-wrap__affix");
			expect(slot?.previousElementSibling).toBe(screen.getByRole("textbox"));
		});

		it("takes the place of endIcon", () => {
			const { container } = render(
				<Input endIcon="kg" endAction={<button type="button">Go</button>} />,
			);
			expect(screen.queryByText("kg")).toBeNull();
			expect(
				container.querySelector(".ds-input-wrap__affix--trailing"),
			).toBeNull();
		});

		it("works with startIcon", () => {
			const { container } = render(
				<Input startIcon="$" endAction={<button type="button">Go</button>} />,
			);
			expect(
				container.querySelector(".ds-input-wrap__affix--leading"),
			).toBeInTheDocument();
			expect(
				container.querySelector(".ds-input-wrap__action"),
			).toBeInTheDocument();
		});
	});

	describe("both affixes", () => {
		it("renders both leading and trailing affix spans", () => {
			const { container } = render(
				<Input startIcon={<span>$</span>} endIcon={<span>kg</span>} />,
			);
			expect(
				container.querySelector(".ds-input-wrap__affix--leading"),
			).toBeInTheDocument();
			expect(
				container.querySelector(".ds-input-wrap__affix--trailing"),
			).toBeInTheDocument();
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(<Input className="extra" />);
			expect(screen.getByRole("textbox")).toHaveClass("ds-input", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the input element", () => {
			const ref = React.createRef<HTMLInputElement>();
			render(<Input ref={ref} />);
			expect(ref.current).toBeInstanceOf(HTMLInputElement);
			expect(ref.current).toBe(screen.getByRole("textbox"));
		});
	});

	describe("field a11y context", () => {
		it("takes id/aria-describedby/aria-invalid from the nearest field", () => {
			render(
				<FieldA11yContext.Provider
					value={{
						id: "f1",
						hintId: "f1-hint",
						describedBy: "f1-hint",
						invalid: true,
					}}
				>
					<Input />
				</FieldA11yContext.Provider>,
			);
			const input = screen.getByRole("textbox");
			expect(input).toHaveAttribute("id", "f1");
			expect(input).toHaveAttribute("aria-describedby", "f1-hint");
			expect(input).toHaveAttribute("aria-invalid", "true");
		});

		it("lets an explicit prop win over the field's context", () => {
			render(
				<FieldA11yContext.Provider
					value={{
						id: "f1",
						hintId: undefined,
						describedBy: "f1-hint",
						invalid: true,
					}}
				>
					<Input
						id="own-id"
						aria-describedby="own-describedby"
						invalid={false}
					/>
				</FieldA11yContext.Provider>,
			);
			const input = screen.getByRole("textbox");
			expect(input).toHaveAttribute("id", "own-id");
			expect(input).toHaveAttribute("aria-describedby", "own-describedby");
			expect(input).not.toHaveAttribute("aria-invalid");
		});

		it("has no id/describedby/invalid outside a field", () => {
			render(<Input />);
			const input = screen.getByRole("textbox");
			expect(input).not.toHaveAttribute("id");
			expect(input).not.toHaveAttribute("aria-describedby");
			expect(input).not.toHaveAttribute("aria-invalid");
		});
	});
});

describe("Field", () => {
	describe("base class", () => {
		it("always applies ds-field", () => {
			const { container } = render(<Field>Content</Field>);
			expect(container.firstChild).toHaveClass("ds-field");
		});
	});

	describe("label", () => {
		it("renders no label element when omitted", () => {
			const { container } = render(<Field>Content</Field>);
			expect(container.querySelector("label")).toBeNull();
		});

		it("renders label with ds-field__label and correct htmlFor", () => {
			render(
				<Field label="Name" htmlFor="name-input">
					Content
				</Field>,
			);
			const label = screen.getByText("Name");
			expect(label.tagName).toBe("LABEL");
			expect(label).toHaveClass("ds-field__label");
			expect(label).toHaveAttribute("for", "name-input");
		});
	});

	describe("error", () => {
		it("renders no error span by default", () => {
			const { container } = render(<Field>Content</Field>);
			expect(container.querySelector(".ds-field__error")).toBeNull();
		});

		it("renders error span when error is provided", () => {
			render(<Field error="Required field">Content</Field>);
			expect(screen.getByText("Required field")).toHaveClass("ds-field__error");
		});

		it("suppresses hint when both error and hint are provided", () => {
			const { container } = render(
				<Field error="Bad value" hint="Helpful hint">
					Content
				</Field>,
			);
			expect(container.querySelector(".ds-field__error")).toBeInTheDocument();
			expect(container.querySelector(".ds-field__hint")).toBeNull();
		});
	});

	describe("hint", () => {
		it("renders no hint span by default", () => {
			const { container } = render(<Field>Content</Field>);
			expect(container.querySelector(".ds-field__hint")).toBeNull();
		});

		it("renders hint span when hint is provided and there is no error", () => {
			render(<Field hint="Helpful hint">Content</Field>);
			expect(screen.getByText("Helpful hint")).toHaveClass("ds-field__hint");
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			const { container } = render(<Field className="extra">Content</Field>);
			expect(container.firstChild).toHaveClass("ds-field", "extra");
		});
	});

	describe("children", () => {
		it("renders children inside the field wrapper", () => {
			render(
				<Field>
					<input data-testid="ctrl" />
				</Field>,
			);
			expect(screen.getByTestId("ctrl")).toBeInTheDocument();
		});
	});
});
