import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return {
		...actual,
		loadGlideForm: vi.fn(),
		saveRecord: vi.fn(),
		fetchFormActions: vi.fn().mockResolvedValue(null),
	};
});

import {
	type LoadGlideFormResult,
	loadGlideForm,
	saveRecord,
} from "@servicenow/ui-sdk";
import { NowForm } from "./NowForm";

function formFor(sysId: string, shortDescription: string): LoadGlideFormResult {
	return {
		schema: {
			type: "object",
			properties: { short_description: { type: "string", title: "Summary" } },
		},
		ui: {},
		data: { short_description: shortDescription },
		displayValues: {},
		meta: {
			sysId,
			modCount: 0,
			baseTable: "incident",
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
}

const saved = {
	status: "success" as const,
	fieldErrors: [],
	serverValues: {},
	serverMessages: [],
};

function getForm(container: HTMLElement): HTMLFormElement {
	const form = container.querySelector("form");
	if (!form) throw new Error("expected a <form> to be rendered");
	return form;
}

async function editAndSaveA(container: HTMLElement) {
	fireEvent.change(await screen.findByLabelText("Summary"), {
		target: { value: "A edited" },
	});
	fireEvent.submit(getForm(container));
}

async function expectSaveOfBWithItsOwnValues(container: HTMLElement) {
	fireEvent.change(screen.getByLabelText("Summary"), {
		target: { value: "B edited" },
	});
	fireEvent.submit(getForm(container));
	await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(2));
	expect(vi.mocked(saveRecord).mock.calls[1][0]).toMatchObject({
		table: "incident",
		sysId: "B",
		payload: { short_description: "B edited" },
	});
}

describe("NowForm: post-save reload", () => {
	beforeEach(() => {
		vi.mocked(loadGlideForm).mockImplementation(async ({ sysId }) =>
			sysId === "A" ? formFor("A", "A original") : formFor("B", "B original"),
		);
		vi.mocked(saveRecord).mockReset().mockResolvedValue(saved);
	});

	it("does not write record A's values to record B when A's reload lands after the switch", async () => {
		const { container, rerender } = render(
			<NowForm table="incident" sysId="A" />,
		);
		await screen.findByLabelText("Summary");
		vi.mocked(loadGlideForm).mockClear();
		let resolveReloadOfA!: (form: LoadGlideFormResult) => void;
		vi.mocked(loadGlideForm).mockReturnValueOnce(
			new Promise((resolve) => {
				resolveReloadOfA = resolve;
			}),
		);
		await editAndSaveA(container);
		await waitFor(() => expect(loadGlideForm).toHaveBeenCalledTimes(1));

		rerender(<NowForm table="incident" sysId="B" />);
		await waitFor(() =>
			expect(screen.getByLabelText("Summary")).toHaveValue("B original"),
		);
		await act(async () => {
			resolveReloadOfA(formFor("A", "A edited"));
		});
		expect(screen.getByLabelText("Summary")).toHaveValue("B original");
		await expectSaveOfBWithItsOwnValues(container);
	});

	it("tracks and saves record B against its own values when the switch happens while A is still saving", async () => {
		let resolveSave!: (result: typeof saved) => void;
		vi.mocked(saveRecord).mockReturnValueOnce(
			new Promise((resolve) => {
				resolveSave = resolve;
			}),
		);
		const { container, rerender } = render(
			<NowForm table="incident" sysId="A" />,
		);
		await editAndSaveA(container);
		await waitFor(() => expect(saveRecord).toHaveBeenCalledTimes(1));

		rerender(<NowForm table="incident" sysId="B" />);
		await waitFor(() =>
			expect(screen.getByLabelText("Summary")).toHaveValue("B original"),
		);
		vi.mocked(loadGlideForm).mockImplementation(async () =>
			formFor("A", "A edited"),
		);
		await act(async () => {
			resolveSave(saved);
		});
		expect(screen.getByLabelText("Summary")).toHaveValue("B original");
		fireEvent.change(screen.getByLabelText("Summary"), {
			target: { value: "A edited" },
		});
		const unload = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(unload);
		expect(unload.defaultPrevented).toBe(true);
		vi.mocked(loadGlideForm).mockImplementation(async () =>
			formFor("B", "B original"),
		);
		await expectSaveOfBWithItsOwnValues(container);
	});
});
