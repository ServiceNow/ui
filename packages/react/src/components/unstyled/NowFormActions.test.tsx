import { act, fireEvent, render, screen } from "@testing-library/react";
import type { JSONSchema7 } from "json-schema";
import { describe, expect, it, vi } from "vitest";
import { NowForm } from "./NowForm";
import { NowFormActions } from "./NowFormActions";
import { NowFormProvider } from "./NowFormProvider";

const schema: JSONSchema7 = {
	type: "object",
	properties: { name: { type: "string", title: "Name" } },
};

describe("NowFormActions — placement", () => {
	it("renders the footer bar inside the form by default", () => {
		render(<NowForm schema={schema} onSubmit={() => {}} />);
		expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
	});

	it("hideActions suppresses the footer bar", () => {
		render(<NowForm schema={schema} onSubmit={() => {}} hideActions />);
		expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
	});

	it("renders the nearest form's actions in an external bar under a provider", () => {
		render(
			<NowFormProvider>
				<header>
					<NowFormActions />
				</header>
				<NowForm schema={schema} onSubmit={() => {}} hideActions />
			</NowFormProvider>,
		);
		// The only Save button is the external (header) one.
		expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
	});

	it("renders nothing (and does not throw) when no form is bound", () => {
		const { container } = render(<NowFormActions />);
		expect(container.querySelector(".ds-form__actions")).toBeNull();
	});
});

describe("NowFormActions — cross-tree wiring", () => {
	it("runs a non-submit action clicked from the external bar", async () => {
		const ping = vi.fn();
		render(
			<NowFormProvider>
				<NowFormActions />
				<NowForm
					schema={schema}
					hideActions
					actions={[{ name: "ping", label: "Ping", onClick: ping }]}
				/>
			</NowFormProvider>,
		);
		// The handler runs via an async executeAction that flips busy state in a
		// trailing microtask; await inside act() so that update is covered.
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Ping" }));
		});
		expect(ping).toHaveBeenCalledTimes(1);
	});

	it("associates the external submit button with the form via the form attribute", () => {
		const { container } = render(
			<NowFormProvider>
				<NowFormActions />
				<NowForm schema={schema} onSubmit={() => {}} hideActions />
			</NowFormProvider>,
		);
		const form = container.querySelector("form") as HTMLFormElement;
		const save = screen.getByRole("button", { name: "Save" });
		expect(save.getAttribute("type")).toBe("submit");
		// Out-of-form association: the button points at the form's id.
		expect(save.getAttribute("form")).toBe(form.id);
		expect(form.id).toBeTruthy();
	});

	it("surfaces a failed action's message in the external bar", async () => {
		const onClick = vi.fn(() => {
			throw new Error("Assignment group is required");
		});
		render(
			<NowFormProvider>
				<NowFormActions />
				<NowForm
					schema={schema}
					hideActions
					actions={[{ name: "assign", label: "Assign", onClick }]}
				/>
			</NowFormProvider>,
		);
		await act(async () => {
			fireEvent.click(screen.getByRole("button", { name: "Assign" }));
		});
		expect(
			screen.getByText("Assignment group is required"),
		).toBeInTheDocument();
	});

	it("shows the same set in a header and footer when the footer is not hidden", () => {
		render(
			<NowFormProvider>
				<NowFormActions />
				<NowForm schema={schema} onSubmit={() => {}} />
			</NowFormProvider>,
		);
		// One from the external header bar, one from the built-in footer.
		expect(screen.getAllByRole("button", { name: "Save" })).toHaveLength(2);
	});
});
