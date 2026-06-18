import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
	describe("base class", () => {
		it("always applies ds-switch to the control", () => {
			render(<Switch />);
			expect(screen.getByRole("switch")).toHaveClass("ds-switch");
		});
	});

	describe("no label", () => {
		it("renders bare switch without a wrapper label", () => {
			const { container } = render(<Switch />);
			expect(container.querySelector(".ds-switch-row")).toBeNull();
		});
	});

	describe("with label", () => {
		it("wraps switch in a label with ds-switch-row", () => {
			const { container } = render(<Switch label="Notifications" />);
			const row = container.querySelector(".ds-switch-row");
			expect(row).toBeInTheDocument();
			expect(row?.tagName).toBe("LABEL");
		});

		it("renders the label text", () => {
			render(<Switch label="Notifications" />);
			expect(screen.getByText("Notifications")).toBeInTheDocument();
		});

		it("associates label with switch via id", () => {
			render(<Switch id="notif" label="Notifications" />);
			const label = screen.getByText("Notifications").closest("label");
			expect(label).toHaveAttribute("for", "notif");
		});

		it("sets data-disabled on the wrapper when disabled", () => {
			render(<Switch label="Toggle" disabled />);
			const label = screen.getByText("Toggle").closest("label");
			expect(label).toHaveAttribute("data-disabled");
		});

		it("does not set data-disabled when not disabled", () => {
			render(<Switch label="Toggle" />);
			const label = screen.getByText("Toggle").closest("label");
			expect(label).not.toHaveAttribute("data-disabled");
		});
	});

	describe("className", () => {
		it("merges custom className on the switch control", () => {
			render(<Switch className="extra" />);
			expect(screen.getByRole("switch")).toHaveClass("ds-switch", "extra");
		});
	});

	describe("ref", () => {
		it("forwards ref to the switch button element", () => {
			const ref = React.createRef<HTMLButtonElement>();
			render(<Switch ref={ref} />);
			expect(ref.current).toBeInstanceOf(HTMLButtonElement);
			expect(ref.current).toBe(screen.getByRole("switch"));
		});
	});
});
