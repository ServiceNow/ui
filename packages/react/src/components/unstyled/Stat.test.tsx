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
});
