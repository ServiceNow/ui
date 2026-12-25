import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DescriptionList, DescriptionListItem } from "./DescriptionList";

describe("DescriptionList", () => {
	it("renders a <dl> with the horizontal layout by default", () => {
		const { container } = render(
			<DescriptionList className="extra">
				<DescriptionListItem label="Floor">2</DescriptionListItem>
			</DescriptionList>,
		);
		const list = container.querySelector("dl");
		expect(list).not.toBeNull();
		expect(list).toHaveClass(
			"ds-description-list",
			"ds-description-list--horizontal",
			"extra",
		);
	});

	it("applies the stacked layout class", () => {
		const { container } = render(
			<DescriptionList layout="stacked">
				<DescriptionListItem label="Floor">2</DescriptionListItem>
			</DescriptionList>,
		);
		expect(container.querySelector("dl")).toHaveClass(
			"ds-description-list--stacked",
		);
	});
});

describe("DescriptionListItem", () => {
	it("renders the label as a term and the value as its definition", () => {
		render(
			<DescriptionList>
				<DescriptionListItem label="Zone">North</DescriptionListItem>
			</DescriptionList>,
		);
		expect(screen.getByRole("term")).toHaveTextContent("Zone");
		expect(screen.getByRole("definition")).toHaveTextContent("North");
	});

	it("groups the pair in a div that takes className and rest props", () => {
		render(
			<DescriptionList>
				<DescriptionListItem label="Zone" className="extra" data-testid="item">
					North
				</DescriptionListItem>
			</DescriptionList>,
		);
		const item = screen.getByTestId("item");
		expect(item.tagName).toBe("DIV");
		expect(item).toHaveClass("ds-description-list__item", "extra");
	});

	it.each([
		["undefined", undefined],
		["null", null],
		["an empty string", ""],
		["whitespace", "  "],
		["false", false],
		["true", true],
		["an empty array", []],
		["an array of blanks", [null, false, " "]],
	])("renders an em dash when the value is %s", (_, value) => {
		render(
			<DescriptionList>
				<DescriptionListItem label="Features">{value}</DescriptionListItem>
			</DescriptionList>,
		);
		expect(screen.getByRole("definition")).toHaveTextContent("—");
	});

	it("keeps 0 as a value", () => {
		render(
			<DescriptionList>
				<DescriptionListItem label="Bookings">{0}</DescriptionListItem>
			</DescriptionList>,
		);
		expect(screen.getByRole("definition")).toHaveTextContent("0");
	});
});
