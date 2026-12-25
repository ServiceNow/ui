import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Stat } from "./Stat";

describe("Stat", () => {
	it("renders the value and label as one phrase", () => {
		render(<Stat data-testid="stat" value={12} label="available" />);
		expect(screen.getByTestId("stat")).toHaveTextContent(/^12 available$/);
	});

	it("puts the value and label in their own spans", () => {
		render(<Stat data-testid="stat" value={3} label="booked today" />);
		const stat = screen.getByTestId("stat");
		expect(stat.querySelector(".ds-stat__value")).toHaveTextContent("3");
		expect(stat.querySelector(".ds-stat__label")).toHaveTextContent(
			"booked today",
		);
	});

	it("defaults to the neutral tone and merges className", () => {
		render(
			<Stat data-testid="stat" value={1} label="free" className="extra" />,
		);
		expect(screen.getByTestId("stat")).toHaveClass(
			"ds-stat",
			"ds-stat--neutral",
			"extra",
		);
	});

	it.each([
		"neutral",
		"accent",
		"positive",
		"negative",
		"caution",
	] as const)("applies the %s tone class", (tone) => {
		render(<Stat data-testid="stat" value={1} label="free" tone={tone} />);
		expect(screen.getByTestId("stat")).toHaveClass(`ds-stat--${tone}`);
	});

	it("keeps 0 as a value", () => {
		render(<Stat data-testid="stat" value={0} label="available" />);
		expect(screen.getByTestId("stat")).toHaveTextContent("0 available");
	});

	describe("aria-label", () => {
		it("renders the label as hidden text and hides the visible text", () => {
			const { container } = render(
				<Stat value={4} label="P1" aria-label="4 priority 1 incidents" />,
			);
			expect(container.querySelector("[aria-label]")).toBeNull();
			expect(screen.getByText("4")).toHaveAttribute("aria-hidden", "true");
			expect(screen.getByText("P1")).toHaveAttribute("aria-hidden", "true");
			expect(screen.getByText("4 priority 1 incidents")).toHaveStyle({
				position: "absolute",
				overflow: "hidden",
			});
		});

		it("puts aria-label on the stat when it has a role", () => {
			render(
				<Stat role="img" value={4} label="P1" aria-label="4 P1 incidents" />,
			);
			expect(
				screen.getByRole("img", { name: "4 P1 incidents" }),
			).toBeInTheDocument();
			expect(document.querySelector(".ds-stat__sr-label")).toBeNull();
		});

		it("leaves the visible text exposed without aria-label", () => {
			render(<Stat data-testid="stat" value={2} label="free" />);
			expect(
				screen.getByTestId("stat").querySelectorAll("[aria-hidden]"),
			).toHaveLength(0);
		});
	});
});
