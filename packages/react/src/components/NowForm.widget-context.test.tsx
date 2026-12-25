import type { WidgetContext } from "@servicenow/ui-sdk";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return {
		...actual,
		loadGlideForm: vi.fn(),
		saveRecord: vi.fn(),
		runDataLookup: vi.fn(),
		fetchFormActions: vi.fn().mockResolvedValue(null),
	};
});

import {
	type LoadGlideFormResult,
	loadGlideForm,
	runDataLookup,
	saveRecord,
} from "@servicenow/ui-sdk";
import { NowField } from "./NowField";
import { NowForm } from "./NowForm";

const loadedDepartment = "a".repeat(32);
const otherDepartment = "b".repeat(32);

const userForm: LoadGlideFormResult = {
	schema: {
		type: "object",
		properties: {
			user_name: { type: "string", title: "User ID" },
			department: {
				type: "string",
				title: "Department",
				"x-snc-reference": "cmn_department",
			} as LoadGlideFormResult["schema"],
		},
	},
	ui: {},
	data: { user_name: "abel.tuter", department: loadedDepartment },
	displayValues: { department: "Product Management" },
	meta: {
		sysId: "user-1",
		modCount: 0,
		baseTable: "sys_user",
		canRead: true,
		isValid: true,
		lastErrorMessage: "",
		encodedRecord: "",
	},
	formMessages: [],
	fieldMessages: [],
	dataLookupFields: [],
	actions: null,
};

const tab = (caption: string, field: string) => ({
	sysId: caption,
	caption,
	captionDisplay: caption,
	rows: [[{ fields: [field] }]],
});

let seen: WidgetContext | undefined;

function DepartmentProbe(ctx: WidgetContext) {
	seen = ctx;
	return (
		<span>
			<output data-testid="label">{ctx.displayValue ?? "(none)"}</output>
			<button
				type="button"
				onClick={() => ctx.setValue(otherDepartment, "Finance")}
			>
				pick with label
			</button>
			<button type="button" onClick={() => ctx.setValue(otherDepartment)}>
				pick without label
			</button>
			<button type="button" onClick={() => ctx.setValue(loadedDepartment)}>
				pick the loaded record
			</button>
		</span>
	);
}

function renderUserForm() {
	return render(
		<NowForm table="sys_user" sysId="user-1">
			<NowField name="department" render={DepartmentProbe} />
		</NowForm>,
	);
}

beforeEach(() => {
	seen = undefined;
	vi.mocked(loadGlideForm).mockResolvedValue(userForm);
});

describe("WidgetContext in a table-mode NowForm", () => {
	it("carries the form's table, sysId and live values", async () => {
		renderUserForm();
		fireEvent.change(await screen.findByLabelText("User ID"), {
			target: { value: "abel.t" },
		});
		expect(seen).toMatchObject({
			table: "sys_user",
			sysId: "user-1",
			formData: { user_name: "abel.t", department: loadedDepartment },
		});
	});

	it("shows the label that setValue passed", async () => {
		renderUserForm();
		expect((await screen.findByTestId("label")).textContent).toBe(
			"Product Management",
		);
		fireEvent.click(screen.getByText("pick with label"));
		expect(seen?.value).toBe(otherDepartment);
		expect(screen.getByTestId("label").textContent).toBe("Finance");
	});

	it("drops the old label when setValue passes none", async () => {
		renderUserForm();
		fireEvent.click(await screen.findByText("pick without label"));
		expect(seen?.value).toBe(otherDepartment);
		expect(screen.getByTestId("label").textContent).toBe("(none)");
	});

	it("restores the server's label when the value returns to the loaded one", async () => {
		renderUserForm();
		fireEvent.click(await screen.findByText("pick without label"));
		fireEvent.click(screen.getByText("pick the loaded record"));
		expect(screen.getByTestId("label").textContent).toBe("Product Management");
	});
});

describe("a NowForm that reloads after Save", () => {
	it("shows the server's label for a new value with the same label text", async () => {
		vi.mocked(saveRecord).mockResolvedValue({
			status: "success",
			fieldErrors: [],
			serverValues: {},
			serverMessages: [],
		});
		const { container } = renderUserForm();
		fireEvent.click(await screen.findByText("pick with label"));
		vi.mocked(loadGlideForm).mockResolvedValue({
			...userForm,
			data: { ...userForm.data, department: otherDepartment },
		});
		const loadsBeforeSave = vi.mocked(loadGlideForm).mock.calls.length;
		const form = container.querySelector("form");
		expect(form).not.toBeNull();
		fireEvent.submit(form as HTMLFormElement);
		await waitFor(() =>
			expect(loadGlideForm).toHaveBeenCalledTimes(loadsBeforeSave + 1),
		);
		await waitFor(() =>
			expect(screen.getByTestId("label").textContent).toBe(
				"Product Management",
			),
		);
		expect(seen?.value).toBe(otherDepartment);
	});
});

describe("a data lookup in a table-mode NowForm", () => {
	it("shows the lookup's label for a new value with the same label text", async () => {
		vi.mocked(loadGlideForm).mockResolvedValue({
			...userForm,
			dataLookupFields: [
				{
					field: "user_name",
					definitions: [{ name: "Department", sysId: "lookup-1" }],
				},
			],
		});
		vi.mocked(runDataLookup).mockResolvedValue([
			{
				name: "department",
				value: otherDepartment,
				displayValue: "Product Management",
			},
		]);
		renderUserForm();
		fireEvent.change(await screen.findByLabelText("User ID"), {
			target: { value: "abel.t" },
		});
		await waitFor(() => expect(seen?.value).toBe(otherDepartment));
		expect(screen.getByTestId("label").textContent).toBe("Product Management");
	});
});

describe("a picked label in a tabbed NowForm", () => {
	beforeEach(() => {
		vi.mocked(loadGlideForm).mockResolvedValue({
			...userForm,
			ui: {
				layout: {
					sections: [
						tab("Organization", "department"),
						tab("Account", "user_name"),
					],
				},
			},
		});
	});

	it("survives a switch to another tab and back", async () => {
		renderUserForm();
		fireEvent.click(await screen.findByText("pick with label"));
		fireEvent.mouseDown(screen.getByRole("tab", { name: "Account" }));
		expect(screen.queryByTestId("label")).toBeNull();
		fireEvent.mouseDown(screen.getByRole("tab", { name: "Organization" }));
		expect(screen.getByTestId("label").textContent).toBe("Finance");
	});
});

describe("WidgetContext in a schema-mode NowForm", () => {
	it("shows the supplied label when the data prop changes to a value with the same label text", () => {
		const form = (department: string) => (
			<NowForm
				schema={userForm.schema}
				data={{ department }}
				onChange={vi.fn()}
				displayValues={{ department: "Finance" }}
			>
				<NowField name="department" render={DepartmentProbe} />
			</NowForm>
		);
		const { rerender } = render(form(loadedDepartment));
		rerender(form(otherDepartment));
		expect(screen.getByTestId("label").textContent).toBe("Finance");
	});

	it("keeps the label when a controlled form without onChange ignores setValue", () => {
		const Relabel = (ctx: WidgetContext) => (
			<span>
				<output data-testid="label">{ctx.displayValue ?? "(none)"}</output>
				<button
					type="button"
					onClick={() => ctx.setValue(ctx.value, "Replacement")}
				>
					relabel
				</button>
			</span>
		);
		render(
			<NowForm
				schema={userForm.schema}
				data={{ department: loadedDepartment }}
				displayValues={{ department: "Product Management" }}
			>
				<NowField name="department" render={Relabel} />
			</NowForm>,
		);
		fireEvent.click(screen.getByText("relabel"));
		expect(screen.getByTestId("label").textContent).toBe("Product Management");
	});

	it("has live values and no table or sysId", () => {
		render(
			<NowForm
				schema={userForm.schema}
				defaultData={{ user_name: "abel.tuter" }}
			>
				<NowField name="department" render={DepartmentProbe} />
			</NowForm>,
		);
		expect(seen?.formData).toEqual({ user_name: "abel.tuter" });
		expect(seen?.table).toBeUndefined();
		expect(seen?.sysId).toBeUndefined();
	});
});
