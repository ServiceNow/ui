import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { Separator } from "./Separator";

describe("Separator", () => {
	describe("base class", () => {
		it("always applies ds-separator", () => {
			render(<Separator />);
			expect(screen.getByRole("separator")).toHaveClass("ds-separator");
		});
	});

	describe("orientation", () => {
		it("defaults to horizontal", () => {
			render(<Separator />);
			expect(screen.getByRole("separator")).toHaveAttribute(
				"data-orientation",
				"horizontal",
			);
		});

		it("applies vertical orientation", () => {
			render(<Separator orientation="vertical" />);
			expect(screen.getByRole("separator")).toHaveAttribute(
				"data-orientation",
				"vertical",
			);
		});
	});

	describe("className", () => {
		it("merges custom className", () => {
			render(<Separator className="my-sep" />);
			expect(screen.getByRole("separator")).toHaveClass(
				"ds-separator",
				"my-sep",
			);
		});
	});

	describe("ref", () => {
		it("forwards ref to the separator element", () => {
			const ref = React.createRef<HTMLDivElement>();
			render(<Separator ref={ref} />);
			expect(ref.current).toBeInstanceOf(HTMLDivElement);
			expect(ref.current).toBe(screen.getByRole("separator"));
		});
	});
});
