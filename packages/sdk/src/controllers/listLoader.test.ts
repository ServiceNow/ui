import { describe, expect, it, vi } from "vitest";
import type { LoadGlideListResult } from "../glide/list";
import { createListLoader } from "./listLoader";

function result(over: Partial<LoadGlideListResult> = {}): LoadGlideListResult {
	return {
		records: [{ sysId: "1", fields: {} }],
		total: 1,
		columns: [],
		tableLabel: "Incident",
		defaultSort: { field: "number", dir: "desc" },
		...over,
	} as LoadGlideListResult;
}

function deferred<T>() {
	let resolve!: (v: T) => void;
	const promise = new Promise<T>((res) => {
		resolve = res;
	});
	return { promise, resolve };
}

describe("createListLoader", () => {
	it("doesn't load until given inputs", () => {
		const list = createListLoader();
		expect(list.getState()).toMatchObject({ records: null, loading: true });
	});

	it("loads and publishes the page", async () => {
		const load = vi.fn().mockResolvedValue(result());
		const list = createListLoader();
		list.setInputs({ table: "incident", options: { limit: 5 }, load });
		await vi.waitFor(() => expect(list.getState().loading).toBe(false));
		expect(load).toHaveBeenCalledWith("incident", {
			limit: 5,
			instance: undefined,
		});
		expect(list.getState()).toMatchObject({ total: 1, tableLabel: "Incident" });
	});

	it("compares options by value", async () => {
		const load = vi.fn().mockResolvedValue(result());
		const list = createListLoader();
		list.setInputs({ table: "t", options: { limit: 5 }, load });
		list.setInputs({ table: "t", options: { limit: 5 }, load });
		expect(load).toHaveBeenCalledTimes(1);
		list.setInputs({ table: "t", options: { limit: 10 }, load });
		expect(load).toHaveBeenCalledTimes(2);
	});

	it("keeps the rows during a refetch and after a failed one", async () => {
		const load = vi.fn().mockResolvedValueOnce(result());
		const list = createListLoader();
		list.setInputs({ table: "t", load });
		await vi.waitFor(() => expect(list.getState().loading).toBe(false));
		load.mockRejectedValueOnce(new Error("down"));
		list.refetch();
		expect(list.getState()).toMatchObject({ loading: true, error: null });
		expect(list.getState().records).toHaveLength(1);
		await vi.waitFor(() => expect(list.getState().error).toBe("down"));
		expect(list.getState().records).toHaveLength(1);
	});

	it("drops a superseded answer", async () => {
		const first = deferred<LoadGlideListResult>();
		const load = vi
			.fn()
			.mockReturnValueOnce(first.promise)
			.mockResolvedValueOnce(result({ tableLabel: "Second" }));
		const list = createListLoader();
		list.setInputs({ table: "a", load });
		list.setInputs({ table: "b", load });
		await vi.waitFor(() => expect(list.getState().tableLabel).toBe("Second"));
		first.resolve(result({ tableLabel: "First" }));
		await Promise.resolve();
		expect(list.getState().tableLabel).toBe("Second");
	});

	it("loads again after dispose, even with the same inputs", () => {
		const load = vi.fn().mockReturnValue(new Promise(() => {}));
		const list = createListLoader();
		list.setInputs({ table: "t", load });
		list.dispose();
		list.setInputs({ table: "t", load });
		expect(load).toHaveBeenCalledTimes(2);
	});
});
