import { act, fireEvent, render, screen } from "@testing-library/react";
import type { JSONSchema7 } from "json-schema";
import { describe, expect, it, vi } from "vitest";
import { NowFormActions, NowFormActionsProvider } from "./NowFormActions";
import { NowSchemaForm } from "./NowSchemaForm";

const schema: JSONSchema7 = {
	type: "object",
	properties: { name: { type: "string", title: "Name" } },
};

describe("NowFormActions — placement", () => {
	it("renders the footer bar inside the form by default", () => {
		render(<NowSchemaForm schema={schema} onSubmit={() => {}} />);
		expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
	});

	it("hideActions suppresses the footer bar", () => {
		render(<NowSchemaForm schema={schema} onSubmit={() => {}} hideActions />);
		expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
	});

	it("renders the nearest form's actions in an external bar under a provider", () => {
		render(
			<NowFormActionsProvider>
				<header>
					<NowFormActions />
				</header>
				<NowSchemaForm schema={schema} onSubmit={() => {}} hideActions />
			</NowFormActionsProvider>,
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
			<NowFormActionsProvider>
				<NowFormActions />
				<NowSchemaForm
					schema={schema}
					hideActions
					actions={[{ name: "ping", label: "Ping", onClick: ping }]}
				/>
			</NowFormActionsProvider>,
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
			<NowFormActionsProvider>
				<NowFormActions />
				<NowSchemaForm schema={schema} onSubmit={() => {}} hideActions />
			</NowFormActionsProvider>,
		);
		const form = container.querySelector("form") as HTMLFormElement;
		const save = screen.getByRole("button", { name: "Save" });
		expect(save.getAttribute("type")).toBe("submit");
		// Out-of-form association: the button points at the form's id.
		expect(save.getAttribute("form")).toBe(form.id);
		expect(form.id).toBeTruthy();
	});

	it("shows the same set in a header and footer when the footer is not hidden", () => {
		render(
			<NowFormActionsProvider>
				<NowFormActions />
				<NowSchemaForm schema={schema} onSubmit={() => {}} />
			</NowFormActionsProvider>,
		);
		// One from the external header bar, one from the built-in footer.
		expect(screen.getAllByRole("button", { name: "Save" })).toHaveLength(2);
	});
});
