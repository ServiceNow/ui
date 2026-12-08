import { describe, expect, it, vi } from "vitest";
import type { SaveRecordResult } from "../glide/api";
import { GlideWriteFailure } from "../glide/errors";
import type { LoadGlideFormResult } from "../glide/load";
import {
	createFormActionsLoader,
	createFormLoader,
	createRecordDeleter,
	createRecordSubmitter,
} from "./record";

const form = { schema: {}, data: { a: 1 } } as unknown as LoadGlideFormResult;

describe("createFormLoader", () => {
	it("loads on the first setInputs and clears on a change", async () => {
		const load = vi.fn().mockResolvedValue(form);
		const loader = createFormLoader();
		loader.setInputs({ table: "t", sysId: null, load });
		expect(load).toHaveBeenCalledWith("t", undefined, { instance: undefined });
		await vi.waitFor(() => expect(loader.getState().form).toBe(form));
		loader.setInputs({ table: "t", sysId: null, load });
		expect(load).toHaveBeenCalledTimes(1);
		loader.setInputs({ table: "t", sysId: "s1", options: { view: "v" }, load });
		expect(loader.getState().form).toBeNull();
		expect(load).toHaveBeenLastCalledWith("t", "s1", {
			view: "v",
			instance: undefined,
		});
	});

	it("reloads in place and never rejects", async () => {
		const load = vi.fn().mockResolvedValue(form);
		const loader = createFormLoader();
		loader.setInputs({ table: "t", load });
		await vi.waitFor(() => expect(loader.getState().form).toBe(form));
		load.mockRejectedValueOnce(new Error("gone"));
		await expect(loader.reload()).resolves.toBeUndefined();
		expect(loader.getState()).toEqual({ form, error: "gone" });
	});
});

describe("createRecordSubmitter", () => {
	const saved: SaveRecordResult = {
		status: "partial",
		fieldErrors: [
			{ field: "priority", message: "Recalculated" },
			{ field: "priority", message: "Again" },
		],
		serverValues: { priority: "1" },
		serverMessages: [],
	};

	it("saves with the latest inputs and groups field errors", async () => {
		const save = vi.fn().mockResolvedValue(saved);
		const submitter = createRecordSubmitter({ table: "t", sysId: "s", save });
		submitter.setInputs({
			table: "t",
			sysId: "s",
			save,
			ignoreFields: ["work_notes"],
			baseline: { priority: "3" },
		});
		const result = await submitter.submit({ priority: "2" });
		expect(save).toHaveBeenCalledWith(
			"t",
			"s",
			{ priority: "2" },
			{
				ignoreFields: ["work_notes"],
				baseline: { priority: "3" },
				instance: undefined,
			},
		);
		expect(result).toMatchObject({
			status: "partial",
			fieldErrors: { priority: ["Recalculated", "Again"] },
		});
		expect(submitter.getState()).toEqual({ status: "idle", error: null });
	});

	it("normalizes a failure and rethrows", async () => {
		const failure = new GlideWriteFailure({
			kind: "business-rule-abort",
			message: "Blocked.",
			serverMessages: [],
			cause: undefined,
		});
		const save = vi.fn().mockRejectedValue(failure);
		const submitter = createRecordSubmitter({ table: "t", sysId: "", save });
		await expect(submitter.submit({})).rejects.toBe(failure);
		expect(submitter.getState()).toMatchObject({
			status: "error",
			error: { kind: "business-rule-abort", message: "Blocked." },
		});
	});
});

describe("createRecordDeleter", () => {
	it("resolves with the session messages of an allowed delete", async () => {
		const remove = vi.fn().mockResolvedValue({
			session: { notifications: [] },
		});
		const deleter = createRecordDeleter({ table: "t", sysId: "s", remove });
		await expect(deleter.remove()).resolves.toEqual([]);
		expect(remove).toHaveBeenCalledWith({
			table: "t",
			sysId: "s",
			instance: undefined,
		});
		expect(deleter.getState().status).toBe("idle");
	});

	it("records a failure", async () => {
		const remove = vi.fn().mockRejectedValue(new Error("no"));
		const deleter = createRecordDeleter({ table: "t", sysId: "s", remove });
		await expect(deleter.remove()).rejects.toThrow("no");
		expect(deleter.getState().status).toBe("error");
	});
});

describe("createFormActionsLoader", () => {
	const actions = { buttons: [], links: [], contextMenu: [] };

	it("loads, and re-loads when the encoded record changes", async () => {
		const fetch = vi.fn().mockResolvedValue(actions);
		const loader = createFormActionsLoader();
		loader.setInputs({ table: "t", sysId: null, encodedRecord: "a", fetch });
		await vi.waitFor(() => expect(loader.getState().actions).toBe(actions));
		expect(fetch).toHaveBeenCalledWith(
			expect.objectContaining({ table: "t", sysId: undefined }),
		);
		loader.setInputs({ table: "t", sysId: null, encodedRecord: "a", fetch });
		expect(fetch).toHaveBeenCalledTimes(1);
		loader.setInputs({ table: "t", sysId: null, encodedRecord: "b", fetch });
		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it("clears and skips the request while disabled", async () => {
		const fetch = vi.fn().mockResolvedValue(actions);
		const loader = createFormActionsLoader();
		loader.setInputs({ table: "t", enabled: false, fetch });
		await loader.reload();
		expect(fetch).not.toHaveBeenCalled();
		expect(loader.getState().actions).toBeNull();
	});

	it("reports a failure as a message", async () => {
		const fetch = vi.fn().mockRejectedValue(new Error("down"));
		const loader = createFormActionsLoader();
		loader.setInputs({ table: "t", fetch });
		await vi.waitFor(() => expect(loader.getState().error).toBe("down"));
		expect(loader.getState().loading).toBe(false);
	});
});
