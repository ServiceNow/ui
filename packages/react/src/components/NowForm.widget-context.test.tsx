import type { WidgetContext } from "@servicenow/ui-sdk";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return {
		...actual,
		loadGlideForm: vi.fn(),
		fetchFormActions: vi.fn().mockResolvedValue(null),
	};
});

import { type LoadGlideFormResult, loadGlideForm } from "@servicenow/ui-sdk";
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
