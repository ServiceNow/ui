import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
	describe("base class", () => {
		it("always applies ds-button class", () => {
			render(<Button>Click me</Button>);
			expect(screen.getByRole("button")).toHaveClass("ds-button");
		});
	});

	describe("variant", () => {
		it("defaults to primary", () => {
			render(<Button>Click me</Button>);
			expect(screen.getByRole("button")).toHaveClass("ds-button--primary");
		});

		it.each([
			"primary",
			"secondary",
			"tertiary",
			"negative",
			"bare",
		] as const)("applies %s variant class", (variant) => {
			render(<Button variant={variant}>Click me</Button>);
			expect(screen.getByRole("button")).toHaveClass(`ds-button--${variant}`);
		});
	});

	describe("size", () => {
		it("defaults to md", () => {
			render(<Button>Click me</Button>);
			expect(screen.getByRole("button")).toHaveClass("ds-button--md");
		});

		it.each([
			"xs",
			"sm",
			"md",
			"lg",
			"xl",
		] as const)("applies %s size class", (size) => {
			render(<Button size={size}>Click me</Button>);
			expect(screen.getByRole("button")).toHaveClass(`ds-button--${size}`);
		});
	});

	describe("iconOnly", () => {
		it("does not apply icon class by default", () => {
			render(<Button>Click me</Button>);
			expect(screen.getByRole("button")).not.toHaveClass("ds-button--icon");
		});

		it("applies icon class when iconOnly is true", () => {
			render(
				<Button iconOnly aria-label="Settings">
					<svg />
				</Button>,
			);
			expect(screen.getByRole("button")).toHaveClass("ds-button--icon");
		});

		it("does not apply icon class when iconOnly is false", () => {
			render(<Button iconOnly={false}>Click me</Button>);
			expect(screen.getByRole("button")).not.toHaveClass("ds-button--icon");
		});
	});

	describe("startIcon", () => {
		it("renders nothing before children when not provided", () => {
			render(<Button>Label</Button>);
			expect(
				screen.getByRole("button").querySelector(".ds-button__icon"),
			).toBeNull();
		});

		it("renders icon span before children when provided", () => {
			render(<Button startIcon={<svg data-testid="icon" />}>Label</Button>);
			const button = screen.getByRole("button");
			const icon = button.querySelector(".ds-button__icon");
			expect(icon).toBeInTheDocument();
			expect(icon).toContainElement(screen.getByTestId("icon"));
			expect(icon?.nextSibling?.textContent).toBe("Label");
		});
	});

	describe("endIcon", () => {
		it("renders nothing after children when not provided", () => {
			render(<Button>Label</Button>);
			expect(
				screen.getByRole("button").querySelector(".ds-button__icon"),
			).toBeNull();
		});

		it("renders icon span after children when provided", () => {
			render(<Button endIcon={<svg data-testid="icon" />}>Label</Button>);
			const button = screen.getByRole("button");
			const icon = button.querySelector(".ds-button__icon");
			expect(icon).toBeInTheDocument();
			expect(icon?.previousSibling?.textContent).toBe("Label");
		});
	});

	describe("both icons", () => {
		it("renders leading and trailing icons around children", () => {
			render(
				<Button
					startIcon={<svg data-testid="leading" />}
					endIcon={<svg data-testid="trailing" />}
				>
					Label
				</Button>,
			);
			const button = screen.getByRole("button");
			const icons = button.querySelectorAll(".ds-button__icon");
			expect(icons).toHaveLength(2);
			expect(icons[0]).toContainElement(screen.getByTestId("leading"));
			expect(icons[1]).toContainElement(screen.getByTestId("trailing"));
		});
	});

	describe("className", () => {
		it("merges custom className with generated classes", () => {
			render(<Button className="custom-class">Click me</Button>);
			const button = screen.getByRole("button");
			expect(button).toHaveClass("ds-button");
			expect(button).toHaveClass("custom-class");
		});
	});

	describe("type", () => {
		it("defaults to button", () => {
			render(<Button>Click me</Button>);
			expect(screen.getByRole("button")).toHaveAttribute("type", "button");
		});

		it("accepts submit type", () => {
			render(<Button type="submit">Submit</Button>);
			expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
		});

		it("accepts reset type", () => {
			render(<Button type="reset">Reset</Button>);
			expect(screen.getByRole("button")).toHaveAttribute("type", "reset");
		});
	});

	describe("rest props", () => {
		it("forwards arbitrary props to the button element", () => {
			render(<Button data-testid="my-btn">Click me</Button>);
			expect(screen.getByTestId("my-btn")).toBeInTheDocument();
		});

		it("forwards disabled", () => {
			render(<Button disabled>Click me</Button>);
			expect(screen.getByRole("button")).toBeDisabled();
		});

		it("does not fire onClick when disabled", async () => {
			const onClick = vi.fn();
			render(
				<Button disabled onClick={onClick}>
					Click me
				</Button>,
			);
			await userEvent.click(screen.getByRole("button"));
			expect(onClick).not.toHaveBeenCalled();
		});

		it("calls onClick when clicked", async () => {
			const onClick = vi.fn();
			render(<Button onClick={onClick}>Click</Button>);
			await userEvent.click(screen.getByRole("button"));
			expect(onClick).toHaveBeenCalledOnce();
		});
	});

	describe("loading", () => {
		it("is not busy by default", () => {
			render(<Button>Save</Button>);
			const button = screen.getByRole("button");
			expect(button).not.toHaveAttribute("aria-busy");
			expect(button).not.toHaveAttribute("aria-disabled");
		});

		it("exposes a busy, non-disabled button with a hidden spinner", () => {
			render(<Button loading>Save</Button>);
			const button = screen.getByRole("button", { name: "Save" });
			expect(button).toHaveAttribute("aria-busy", "true");
			expect(button).toHaveAttribute("aria-disabled", "true");
			expect(button).not.toBeDisabled();
			expect(button.querySelector(".ds-button__spinner")).toHaveAttribute(
				"aria-hidden",
				"true",
			);
		});

		it("ignores clicks and does not submit a form", async () => {
			const onClick = vi.fn();
			const onSubmit = vi.fn((event: React.FormEvent) =>
				event.preventDefault(),
			);
			render(
				<form onSubmit={onSubmit}>
					<Button type="submit" loading onClick={onClick}>
						Save
					</Button>
				</form>,
			);
			await userEvent.click(screen.getByRole("button"));
			expect(onClick).not.toHaveBeenCalled();
			expect(onSubmit).not.toHaveBeenCalled();
		});

		it("accepts clicks again once loading clears", async () => {
			const onClick = vi.fn();
			const { rerender } = render(
				<Button loading onClick={onClick}>
					Save
				</Button>,
			);
			rerender(<Button onClick={onClick}>Save</Button>);
			await userEvent.click(screen.getByRole("button"));
			expect(onClick).toHaveBeenCalledOnce();
		});

		it("stays focusable", async () => {
			render(<Button loading>Save</Button>);
			await userEvent.tab();
			expect(screen.getByRole("button")).toHaveFocus();
		});
	});

	describe("ref", () => {
		it("forwards ref to the button element", () => {
			const ref = React.createRef<HTMLButtonElement>();
			render(<Button ref={ref}>Click me</Button>);
			expect(ref.current).toBeInstanceOf(HTMLButtonElement);
			expect(ref.current).toBe(screen.getByRole("button"));
		});
	});
});
