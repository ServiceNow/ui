import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Legend, LegendItem } from "./Legend";

function DeskLegend() {
	return (
		<Legend aria-label="Desk status">
			<LegendItem color="rgb(0, 128, 0)">Available</LegendItem>
			<LegendItem color="var(--ds-color-negative-7)">Booked</LegendItem>
		</Legend>
	);
}

describe("Legend", () => {
	it("renders a labelled list with one listitem per LegendItem", () => {
		render(<DeskLegend />);
		const list = screen.getByRole("list", { name: "Desk status" });
		const items = within(list).getAllByRole("listitem");
		expect(items.map((item) => item.textContent)).toEqual([
			"Available",
			"Booked",
		]);
	});

	it("applies the horizontal orientation class by default", () => {
		render(<DeskLegend />);
		expect(screen.getByRole("list")).toHaveClass(
			"ds-legend",
			"ds-legend--horizontal",
		);
	});

	it("applies the vertical orientation class", () => {
		render(<Legend orientation="vertical" />);
		expect(screen.getByRole("list")).toHaveClass("ds-legend--vertical");
	});

	it("merges className on both parts", () => {
		render(
			<Legend className="extra">
				<LegendItem color="red" className="extra-item">
					Mine
				</LegendItem>
			</Legend>,
		);
		expect(screen.getByRole("list")).toHaveClass("ds-legend", "extra");
		expect(screen.getByRole("listitem")).toHaveClass(
			"ds-legend__item",
			"extra-item",
		);
	});
});

describe("LegendItem", () => {
	it("paints the swatch with the given color and hides it from assistive technology", () => {
		render(<DeskLegend />);
		const [available, booked] = screen.getAllByRole("listitem");
		const availableSwatch = available?.querySelector(".ds-legend__swatch");
		const bookedSwatch = booked?.querySelector(".ds-legend__swatch");
		expect(availableSwatch).not.toBeNull();
		expect(bookedSwatch).not.toBeNull();
		expect(availableSwatch).toHaveStyle({ backgroundColor: "rgb(0, 128, 0)" });
		expect(availableSwatch).toHaveAttribute("aria-hidden", "true");
		expect(bookedSwatch?.getAttribute("style")).toContain(
			"var(--ds-color-negative-7)",
		);
	});

	it("wraps the label in ds-legend__label", () => {
		render(<DeskLegend />);
		expect(screen.getByText("Available")).toHaveClass("ds-legend__label");
	});
});
