import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return { ...actual, fetchChoiceData: vi.fn() };
});

import { fetchChoiceData, type LoadGlideFormResult } from "@servicenow/ui-sdk";
import {
	choicesByCategory,
	hardwareMonitorForm,
} from "../test/dependentChoicesFixture";
import { useDependentChoices } from "./useDependentChoices";

function withoutDependentSubcategory(): LoadGlideFormResult {
	const form = hardwareMonitorForm();
	return {
		...form,
		schema: {
			...form.schema,
			properties: {
				...form.schema.properties,
				subcategory: { type: "string", title: "Subcategory" },
			},
		},
		data: { category: "software", subcategory: "email" },
	};
}

describe("useDependentChoices: responses for a previous form", () => {
	let resolveChoices: (choices: { value: string; label: string }[]) => void;

	beforeEach(() => {
		vi.mocked(fetchChoiceData).mockImplementation(
			() =>
				new Promise((resolve) => {
					resolveChoices = resolve;
				}),
		);
	});

	function renderWithSoftware() {
		const onClear = vi.fn();
		const form = hardwareMonitorForm();
		const view = renderHook(
			({ form, data }) =>
				useDependentChoices({ table: "incident", form, data, onClear }),
			{
				initialProps: {
					form,
					data: { ...form.data, category: "software" } as Record<
						string,
						unknown
					>,
				},
			},
		);
		expect(view.result.current.pending).toMatchObject([
			{ field: "subcategory", status: "loading" },
		]);
		return { ...view, onClear };
	}

	it("ignores a response that arrives after the form is replaced", async () => {
		const { rerender, result, onClear } = renderWithSoftware();

		const next = withoutDependentSubcategory();
		rerender({ form: next, data: next.data });
		await act(async () => resolveChoices(choicesByCategory.hardware));

		expect(onClear).not.toHaveBeenCalled();
		expect(result.current.pending).toEqual([]);
	});

	it("ignores a response that arrives after the hook unmounts", async () => {
		const { unmount, onClear } = renderWithSoftware();

		unmount();
		await act(async () => resolveChoices(choicesByCategory.software));

		expect(onClear).not.toHaveBeenCalled();
	});
});

describe("useDependentChoices: a controlling value that loaded choices before", () => {
	beforeEach(() => {
		vi.mocked(fetchChoiceData)
			.mockResolvedValueOnce(choicesByCategory.software)
			.mockImplementation(() => new Promise(() => {}));
	});

	it("blocks a save while the choices reload", async () => {
		const form = hardwareMonitorForm();
		const { rerender, result } = renderHook(
			({ data }) =>
				useDependentChoices({
					table: "incident",
					form,
					data,
					onClear: vi.fn(),
				}),
			{ initialProps: { data: form.data } },
		);
		for (const data of [
			{ category: "software", subcategory: "" },
			{ category: "hardware", subcategory: "" },
			{ category: "hardware", subcategory: "monitor" },
			{ category: "software", subcategory: "monitor" },
		]) {
			rerender({ data });
			await act(async () => {});
		}

		expect(result.current.pending).toMatchObject([
			{ field: "subcategory", status: "loading" },
		]);
		expect(result.current.form?.ui.fields?.subcategory).toMatchObject({
			"ui:disabled": true,
		});
	});
});
