import { describe, expect, it, vi } from "vitest";
import { createFormMessages } from "../form/messages";
import { GlideWriteFailure } from "../glide/errors";
import { createValidationEngine } from "../validation/engine";
import type { FieldSpec } from "../walk";
import {
	createFormController,
	type FormControllerConfig,
	UnknownFieldError,
} from "./form";

const fields: FieldSpec[] = [
	{ name: "name", schema: { type: "string", title: "Name" }, required: true },
	{
		name: "priority",
		schema: { type: "string", title: "Priority" },
		required: false,
	},
];

function setup(over: Partial<FormControllerConfig> = {}) {
	const messages = createFormMessages();
	for (const p of ["top", "actionbar", "toast"] as const) messages.register(p);
	const config: FormControllerConfig = {
		messages,
		data: { name: "Ann", priority: "3" },
		fields,
		engine: createValidationEngine(),
		...over,
	};
	const controller = createFormController(config);
	const texts = (placement: "actionbar" | "toast") =>
		messages.messagesFor(placement).map((m) => m.text);
	return { controller, messages, texts, config };
}

describe("createFormController — submit", () => {
	it("does nothing without a save wired", async () => {
		const { controller } = setup();
		expect(controller.hasSubmit()).toBe(false);
		await controller.submit();
		expect(controller.getState().submitting).toBe(false);
	});

	it("blocks an invalid form before onSubmit", async () => {
		const onSubmit = vi.fn();
		const { controller, texts } = setup({ data: { name: "" }, onSubmit });
		await controller.submit();
		expect(onSubmit).not.toHaveBeenCalled();
		expect(controller.getState().fieldErrors.name?.length).toBeGreaterThan(0);
		expect(texts("actionbar").length).toBeGreaterThan(0);
	});

	it("runs onSubmit, then the default save, then onSuccess and onSaved", async () => {
		const order: string[] = [];
		const { controller } = setup({
			onSubmit: async () => {
				order.push("onSubmit");
			},
			defaultSave: async () => {
				order.push("save");
				return undefined;
			},
			onSuccess: (e) => order.push(`success:${e.operation}`),
			onSaved: () => order.push("saved"),
		});
		await controller.submit();
		expect(order).toEqual(["onSubmit", "save", "saved", "success:submit"]);
		expect(controller.getState().submitting).toBe(false);
	});

	it("ignores a second submit while one is in flight", async () => {
		let finish!: () => void;
		const defaultSave = vi.fn(
			() =>
				new Promise<undefined>((res) => {
					finish = () => res(undefined);
				}),
		);
		const { controller } = setup({ defaultSave });
		const first = controller.submit();
		await controller.submit();
		await vi.waitFor(() => expect(defaultSave).toHaveBeenCalled());
		finish();
		await first;
		expect(defaultSave).toHaveBeenCalledTimes(1);
	});

	it("skips the default save when onSubmit prevents it", async () => {
		const defaultSave = vi.fn();
		const { controller } = setup({
			onSubmit: ({ preventDefault }) => preventDefault(),
			defaultSave,
		});
		await controller.submit();
		expect(defaultSave).not.toHaveBeenCalled();
	});

	it("reports a partial save as field errors plus a caution naming the fields", async () => {
		const { controller, texts } = setup({
			defaultSave: async () => ({
				fieldErrors: { priority: ["Recalculated"] },
				replacedFields: ["priority"],
				serverMessages: [{ level: "neutral", message: "Rule ran" }],
			}),
		});
		await controller.submit();
		expect(controller.getState().fieldErrors).toEqual({
			priority: ["Recalculated"],
		});
		expect(texts("actionbar")).toEqual([
			"Saved, but the server replaced what you entered for: Priority",
		]);
		expect(texts("toast")).toEqual(["Rule ran"]);
	});

	it("normalizes a failed save into submitError and a banner", async () => {
		const onError = vi.fn();
		const { controller, texts } = setup({
			defaultSave: () =>
				Promise.reject(
					new GlideWriteFailure({
						kind: "business-rule-abort",
						message: "Blocked by a rule.",
						serverMessages: [{ level: "negative", message: "No." }],
						cause: undefined,
					}),
				),
			onError,
		});
		await controller.submit();
		expect(controller.getState().submitError?.kind).toBe("business-rule-abort");
		expect(onError).toHaveBeenCalledWith(
			expect.objectContaining({ operation: "submit" }),
		);
		expect(texts("actionbar")).toEqual(["Blocked by a rule."]);
		expect(texts("toast")).toEqual(["No."]);
	});

	it("lets onError take over the banner", async () => {
		const { controller, texts } = setup({
			defaultSave: () => Promise.reject(new Error("x")),
			onError: (e) => e.preventDefault(),
		});
		await controller.submit();
		expect(texts("actionbar")).toEqual([]);
	});

	it("doesn't report a throwing onSuccess as a failed save", async () => {
		const error = vi.spyOn(console, "error").mockImplementation(() => {});
		const { controller } = setup({
			defaultSave: async () => undefined,
			onSuccess: () => {
				throw new Error("bug");
			},
		});
		await controller.submit();
		expect(controller.getState().submitError).toBeNull();
		expect(error).toHaveBeenCalled();
		error.mockRestore();
	});

	it("rethrows an unknown validateField name from onSubmit", async () => {
		const { controller } = setup({
			onSubmit: async ({ validateField }) => {
				await validateField("nope");
			},
		});
		await expect(controller.submit()).rejects.toBeInstanceOf(UnknownFieldError);
	});

	it("merges consumer field errors and appends consumer messages", async () => {
		const { controller, texts } = setup({
			onSubmit: ({ setFieldErrors, setFormMessages, preventDefault }) => {
				preventDefault();
				setFieldErrors({ name: ["Taken"] });
				setFormMessages([{ level: "negative", message: "Check name" }]);
			},
		});
		await controller.submit();
		expect(controller.getState().fieldErrors).toEqual({ name: ["Taken"] });
		expect(texts("actionbar")).toEqual(["Check name"]);
	});
});

describe("createFormController — edits", () => {
	it("clears a field's error, and the summary once none remain", async () => {
		const { controller, texts } = setup({
			data: { name: "", priority: "" },
			onSubmit: vi.fn(),
		});
		await controller.submit();
		expect(texts("actionbar").length).toBeGreaterThan(0);
		controller.noteEdit("name");
		expect(controller.getState().fieldErrors).toEqual({});
		expect(texts("actionbar")).toEqual([]);
	});
});

describe("createFormController — delete", () => {
	it("runs the intercept, the default delete and onSuccess", async () => {
		const order: string[] = [];
		const { controller, texts } = setup({
			onDelete: () => {
				order.push("onDelete");
			},
			defaultDelete: async () => {
				order.push("delete");
				return [{ level: "neutral", message: "Deleted by rule" }];
			},
			onSuccess: (e) => order.push(`success:${e.operation}`),
		});
		await controller.deleteRecord();
		expect(order).toEqual(["onDelete", "delete", "success:delete"]);
		expect(texts("toast")).toEqual(["Deleted by rule"]);
	});

	it("reports a blocked delete under the delete tag", async () => {
		const { controller, messages } = setup({
			defaultDelete: () => Promise.reject(new Error("no")),
		});
		await controller.deleteRecord();
		expect(messages.messagesFor("actionbar")).toEqual([
			expect.objectContaining({ operation: "delete", level: "negative" }),
		]);
	});
});

describe("createFormController — actions", () => {
	const ctx = {
		data: {},
		mode: "edit" as const,
		reload: async () => {},
		addMessages: () => {},
	};

	it("tracks the busy action and reports a throw", async () => {
		const { controller, texts } = setup();
		let busyDuring: string | null = null;
		await controller.executeAction(
			{
				name: "resolve",
				label: "Resolve",
				onClick: () => {
					busyDuring = controller.getState().busyAction;
					throw new Error("Not allowed");
				},
			},
			ctx,
		);
		expect(busyDuring).toBe("resolve");
		expect(controller.getState().busyAction).toBeNull();
		expect(texts("actionbar")).toEqual(["Not allowed"]);
	});

	it("clears the last action's messages before a new run", async () => {
		const { controller, texts } = setup();
		controller.addActionMessages([{ text: "Assigned" }]);
		expect(texts("actionbar")).toEqual(["Assigned"]);
		await controller.executeAction(
			{ name: "x", label: "X", onClick: () => {} },
			ctx,
		);
		expect(texts("actionbar")).toEqual([]);
	});
});
