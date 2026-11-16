import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
	describe("base class", () => {
		it("always applies ds-badge", () => {
			render(<Badge data-testid="badge" />);
			expect(screen.getByTestId("badge")).toHaveClass("ds-badge");
		});
	});

	describe("tone", () => {
		it("defaults to neutral", () => {
			render(<Badge data-testid="badge" />);
			expect(screen.getByTestId("badge")).toHaveClass("ds-badge--neutral");
		});

		it.each([
			"neutral",
			"accent",
			"positive",
			"negative",
			"caution",
			"outline",
		] as const)("applies %s tone class", (tone) => {
			render(<Badge data-testid="badge" tone={tone} />);
			expect(screen.getByTestId("badge")).toHaveClass(`ds-badge--${tone}`);
		});
	});

	describe("size", () => {
		it("defaults to sm", () => {
			render(<Badge data-testid="badge" />);
			expect(screen.getByTestId("badge")).toHaveClass("ds-badge--sm");
		});

		it.each([
			"xs",
			"sm",
			"md",
			"lg",
		] as const)("applies %s size class", (size) => {
			render(<Badge data-testid="badge" size={size} />);
			expect(screen.getByTestId("badge")).toHaveClass(`ds-badge--${size}`);
		});
	});

	describe("dot", () => {
		it("renders no dot by default", () => {
			const { container } = render(<Badge />);
			expect(container.querySelector(".ds-badge__dot")).toBeNull();
		});

		it("renders dot span when dot is true", () => {
			const { container } = render(<Badge dot />);
			expect(container.querySelector(".ds-badge__dot")).toBeInTheDocument();
		});

		it("renders no dot when dot is false", () => {
			const { container } = render(<Badge dot={false} />);
			expect(container.querySelector(".ds-badge__dot")).toBeNull();
		});
	});

	describe("className", () => {
		it("merges custom className with generated classes", () => {
			render(<Badge data-testid="badge" className="my-class" />);
			const el = screen.getByTestId("badge");
			expect(el).toHaveClass("ds-badge");
			expect(el).toHaveClass("my-class");
		});
	});

	describe("children", () => {
		it("renders children", () => {
			render(<Badge>Active</Badge>);
			expect(screen.getByText("Active")).toBeInTheDocument();
		});
	});
});
