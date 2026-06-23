import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { FormContext, useFormContext } from "./FormContext";

const mockValue = {
	schema: { type: "object" } as const,
	ui: {},
	data: { name: "Alice" },
	displayValues: {},
	setValue: vi.fn(),
};

function Consumer() {
	const ctx = useFormContext();
	return <div data-testid="out">{ctx.data.name as string}</div>;
}

describe("useFormContext", () => {
	it("throws when used outside a FormContext.Provider", () => {
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});
		expect(() => render(<Consumer />)).toThrow(
			"[ui-components] useFormContext must be used inside <NowSchemaForm>.",
		);
		spy.mockRestore();
	});

	it("returns the context value when used inside a FormContext.Provider", () => {
		render(
			<FormContext.Provider value={mockValue}>
				<Consumer />
			</FormContext.Provider>,
		);
		expect(screen.getByTestId("out")).toHaveTextContent("Alice");
	});
});

describe("FormContext", () => {
	it("defaults to null when no provider is present", () => {
		// Verify the raw context default is null (the throw happens inside useFormContext,
		// not in raw useContext — this test just documents the shape).
		function RawConsumer() {
			const ctx = React.useContext(FormContext);
			return <div data-testid="raw">{ctx === null ? "null" : "set"}</div>;
		}
		render(<RawConsumer />);
		expect(screen.getByTestId("raw")).toHaveTextContent("null");
	});
});
