import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { Textarea } from "./Textarea";

describe("Textarea", () => {
	describe("base class", () => {
		it("always applies ds-textarea", () => {
			render(<Textarea />);
			expect(screen.getByRole("textbox")).toHaveClass("ds-textarea");
		});
	});

	describe("invalid", () => {
		it("does not set aria-invalid by default", () => {
			render(<Textarea />);
			expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
		});

		it("sets aria-invalid when invalid is true", () => {
			render(<Textarea invalid />);
			expect(screen.getByRole("textbox")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});

		it("does not set aria-invalid when invalid is false", () => {
			render(<Textarea invalid={false} />);
			expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
		});
	});

	describe("className", () => {
		it("merges custom className with generated classes", () => {
			render(<Textarea className="extra" />);
			expect(screen.getByRole("textbox")).toHaveClass("ds-textarea", "extra");
		});
	});

	describe("rest props", () => {
		it("forwards arbitrary props", () => {
			render(<Textarea data-testid="ta" />);
			expect(screen.getByTestId("ta")).toBeInTheDocument();
		});

		it("forwards placeholder", () => {
			render(<Textarea placeholder="Enter text" />);
			expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
		});
	});

	describe("ref", () => {
		it("forwards ref to the textarea element", () => {
			const ref = React.createRef<HTMLTextAreaElement>();
			render(<Textarea ref={ref} />);
			expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
			expect(ref.current).toBe(screen.getByRole("textbox"));
		});
	});
});
