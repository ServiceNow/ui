import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReadOnlyValue } from "./ReadOnlyValue";

describe("ReadOnlyValue", () => {
	it("renders the value text", () => {
		render(<ReadOnlyValue value="Hello" />);
		expect(screen.getByText("Hello")).toBeInTheDocument();
	});

	it("carries a data-readonly marker", () => {
		const { container } = render(<ReadOnlyValue value="Hello" />);
		expect(
			container.querySelector(".now-schema-form__readonly-value"),
		).toHaveAttribute("data-readonly", "true");
	});

	it("renders an em dash for an empty value", () => {
		const { container } = render(<ReadOnlyValue value="" />);
		expect(container.firstChild).toHaveTextContent("—");
	});

	it("renders an em dash for a whitespace-only value", () => {
		const { container } = render(<ReadOnlyValue value="   " />);
		expect(container.firstChild).toHaveTextContent("—");
	});

	it("mirrors name onto data-field-value", () => {
		const { container } = render(<ReadOnlyValue value="Hello" name="status" />);
		expect(
			container.querySelector(".now-schema-form__readonly-value"),
		).toHaveAttribute("data-field-value", "status");
	});

	it("applies an extra className", () => {
		const { container } = render(
			<ReadOnlyValue value="Hello" className="extra" />,
		);
		expect(
			container.querySelector(".now-schema-form__readonly-value.extra"),
		).toBeInTheDocument();
	});
});
