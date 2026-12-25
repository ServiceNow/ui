import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return {
		...actual,
		loadGlideForm: vi.fn(),
		saveRecord: vi.fn(),
		fetchChoiceData: vi.fn(),
		fetchFormActions: vi.fn().mockResolvedValue(null),
	};
});

import { fetchChoiceData, loadGlideForm, saveRecord } from "@servicenow/ui-sdk";
import {
	choicesByCategory,
	hardwareMonitorForm,
} from "../test/dependentChoicesFixture";
import { NowField } from "./NowField";
import { NowForm } from "./NowForm";

function FormWithToggle() {
	const [shown, setShown] = useState(true);
	return (
		<>
			<button type="button" onClick={() => setShown((s) => !s)}>
				Toggle subcategory
			</button>
			<NowForm table="incident" sysId="INC1" selective>
				<NowField name="category" />
				{shown && <NowField name="subcategory" />}
			</NowForm>
		</>
	);
}

async function choose(field: string, option: string) {
	await userEvent.click(screen.getByRole("combobox", { name: field }));
	await userEvent.click(await screen.findByRole("option", { name: option }));
}

async function listOptions(field: string) {
	await userEvent.click(screen.getByRole("combobox", { name: field }));
	const labels = (await screen.findAllByRole("option")).map(
		(o) => o.textContent,
	);
	await userEvent.keyboard("{Escape}");
	return labels;
}

function submit(container: HTMLElement) {
	const form = container.querySelector("form");
	expect(form).not.toBeNull();
	fireEvent.submit(form as HTMLFormElement);
}

async function toggleSubcategory() {
	await userEvent.click(
		screen.getByRole("button", { name: "Toggle subcategory" }),
	);
}

describe("NowForm: dependent choice fields", () => {
	beforeEach(() => {
		vi.mocked(loadGlideForm).mockResolvedValue(hardwareMonitorForm());
		vi.mocked(fetchChoiceData)
			.mockReset()
			.mockImplementation(
				async ({ serializedChanges }) =>
					choicesByCategory[JSON.parse(serializedChanges ?? "{}").category] ??
					[],
			);
		vi.mocked(saveRecord).mockReset().mockResolvedValue({
			status: "success",
			fieldErrors: [],
			serverValues: {},
			serverMessages: [],
		});
	});

	it("shows the loaded choices without fetching when the controlling value is unchanged", async () => {
		render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		expect(await listOptions("Subcategory")).toEqual(["Monitor", "Laptop"]);
		expect(fetchChoiceData).not.toHaveBeenCalled();
	});

	it("keeps the controlling value's choices after the dependent field remounts", async () => {
		render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await choose("Category", "Software");
		await waitFor(async () =>
			expect(await listOptions("Subcategory")).toContain("Email"),
		);
		await toggleSubcategory();
		await toggleSubcategory();

		expect(await listOptions("Subcategory")).toEqual([
			"Email",
			"Operating system",
		]);
	});

	it("disables a dependent field while its choices load", async () => {
		let resolveChoices: (choices: { value: string; label: string }[]) => void =
			() => {};
		vi.mocked(fetchChoiceData).mockImplementation(
			() =>
				new Promise((resolve) => {
					resolveChoices = resolve;
				}),
		);
		render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await choose("Category", "Software");
		expect(
			screen.getByRole("combobox", { name: "Subcategory" }),
		).toBeDisabled();

		resolveChoices(choicesByCategory.software);
		await waitFor(() =>
			expect(
				screen.getByRole("combobox", { name: "Subcategory" }),
			).toBeEnabled(),
		);
		expect(await listOptions("Subcategory")).toEqual([
			"Email",
			"Operating system",
		]);
	});

	it("blocks Save and shows an error when a dependent field's choices fail to load", async () => {
		vi.mocked(fetchChoiceData).mockRejectedValue(new Error("offline"));
		const { container } = render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await choose("Category", "Software");
		const failed =
			"The choices for Subcategory did not load. Change Category to try again.";
		expect(await screen.findByText(failed)).toBeInTheDocument();
		submit(container);

		await waitFor(() => expect(screen.getAllByText(failed)).toHaveLength(2));
		expect(saveRecord).not.toHaveBeenCalled();
	});

	it("blocks Save while dependent choices load, also when the field is not on the screen", async () => {
		let resolveChoices: (choices: { value: string; label: string }[]) => void =
			() => {};
		vi.mocked(fetchChoiceData).mockImplementation(
			() =>
				new Promise((resolve) => {
					resolveChoices = resolve;
				}),
		);
		const { container } = render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await toggleSubcategory();
		await choose("Category", "Software");
		submit(container);
		expect(
			await screen.findByText(
				"The choices for Subcategory are loading. Save again when they load.",
			),
		).toBeInTheDocument();
		expect(saveRecord).not.toHaveBeenCalled();

		await act(async () => resolveChoices(choicesByCategory.software));
		submit(container);
		await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
		expect(vi.mocked(saveRecord).mock.calls[0][0].payload).toMatchObject({
			category: "software",
			subcategory: "",
		});
	});

	it("keeps a dependent field a choice field when its new choices are empty", async () => {
		vi.mocked(fetchChoiceData).mockResolvedValue([]);
		const { container } = render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await choose("Category", "Software");
		await waitFor(() =>
			expect(
				screen.getByRole("combobox", { name: "Subcategory" }),
			).toBeEnabled(),
		);
		expect(
			screen.queryByRole("textbox", { name: "Subcategory" }),
		).not.toBeInTheDocument();

		submit(container);
		await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
		expect(vi.mocked(saveRecord).mock.calls[0][0].payload).toMatchObject({
			category: "software",
			subcategory: "",
		});
	});

	it("saves a choice from the refreshed list", async () => {
		const { container } = render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await choose("Category", "Software");
		await waitFor(async () =>
			expect(await listOptions("Subcategory")).toContain("Email"),
		);
		await choose("Subcategory", "Email");

		submit(container);
		await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
		expect(vi.mocked(saveRecord).mock.calls[0][0].payload).toMatchObject({
			category: "software",
			subcategory: "email",
		});
	});

	it("refreshes and clears a dependent field whose controlling value changed while it was not mounted", async () => {
		const { container } = render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await toggleSubcategory();
		await choose("Category", "Software");
		await toggleSubcategory();

		await waitFor(async () =>
			expect(await listOptions("Subcategory")).toEqual([
				"Email",
				"Operating system",
			]),
		);

		submit(container);
		await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
		expect(vi.mocked(saveRecord).mock.calls[0][0].payload).toMatchObject({
			category: "software",
			subcategory: "",
		});
	});

	it("clears a refreshed choice when the controlling value returns to the loaded value", async () => {
		const { container } = render(<FormWithToggle />);
		await screen.findByRole("combobox", { name: "Subcategory" });

		await choose("Category", "Software");
		await waitFor(async () =>
			expect(await listOptions("Subcategory")).toContain("Email"),
		);
		await choose("Subcategory", "Email");
		await toggleSubcategory();
		await choose("Category", "Hardware");

		submit(container);
		await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));
		expect(vi.mocked(saveRecord).mock.calls[0][0].payload).toMatchObject({
			subcategory: "",
		});
		expect(fetchChoiceData).toHaveBeenCalledTimes(1);
	});

	it("removes the error of a dependent field that the form clears", async () => {
		const { container } = render(
			<NowForm
				table="incident"
				sysId="INC1"
				actions={{
					submit: {
						onSubmit: ({ setFieldErrors, preventDefault }) => {
							setFieldErrors({ subcategory: ["Pick another subcategory."] });
							preventDefault();
						},
					},
				}}
			/>,
		);
		await screen.findByRole("combobox", { name: "Subcategory" });
		submit(container);
		expect(
			await screen.findByText("Pick another subcategory."),
		).toBeInTheDocument();

		await choose("Category", "Software");

		await waitFor(() =>
			expect(
				screen.queryByText("Pick another subcategory."),
			).not.toBeInTheDocument(),
		);
	});

	it("removes the errors of every dependent field that the form clears", async () => {
		const form = hardwareMonitorForm();
		const properties = form.schema.properties ?? {};
		vi.mocked(loadGlideForm).mockResolvedValue({
			...form,
			schema: {
				...form.schema,
				properties: {
					...properties,
					item: { ...(properties.subcategory as object), title: "Item" },
				},
			},
			data: { ...form.data, item: "laptop" },
		});
		const { container } = render(
			<NowForm
				table="incident"
				sysId="INC1"
				actions={{
					submit: {
						onSubmit: ({ setFieldErrors, preventDefault }) => {
							setFieldErrors({
								subcategory: ["Pick another subcategory."],
								item: ["Pick another item."],
							});
							preventDefault();
						},
					},
				}}
			/>,
		);
		await screen.findByRole("combobox", { name: "Item" });
		submit(container);
		expect(await screen.findByText("Pick another item.")).toBeInTheDocument();

		await choose("Category", "Software");

		await waitFor(() => {
			expect(
				screen.queryByText("Pick another subcategory."),
			).not.toBeInTheDocument();
			expect(screen.queryByText("Pick another item.")).not.toBeInTheDocument();
		});
	});
});

describe("NowForm: a dependent field that the form clears", () => {
	beforeEach(() => {
		vi.mocked(loadGlideForm).mockResolvedValue({
			...hardwareMonitorForm(),
			displayValues: { subcategory: "Monitor" },
		});
		vi.mocked(fetchChoiceData)
			.mockReset()
			.mockImplementation(
				async ({ serializedChanges }) =>
					choicesByCategory[JSON.parse(serializedChanges ?? "{}").category] ??
					[],
			);
	});

	it("gives a custom widget no label after it clears an edited value", async () => {
		render(
			<NowForm table="incident" sysId="INC1" selective>
				<NowField name="category" />
				<NowField
					name="subcategory"
					render={(ctx) => (
						<span>
							<output data-testid="subcategory-label">
								{ctx.displayValue ?? "(none)"}
							</output>
							<button type="button" onClick={() => ctx.setValue("laptop")}>
								pick laptop
							</button>
						</span>
					)}
				/>
			</NowForm>,
		);
		expect((await screen.findByTestId("subcategory-label")).textContent).toBe(
			"Monitor",
		);
		fireEvent.click(screen.getByText("pick laptop"));
		await choose("Category", "Software");
		await waitFor(() =>
			expect(screen.getByTestId("subcategory-label").textContent).toBe(
				"(none)",
			),
		);
	});
});
