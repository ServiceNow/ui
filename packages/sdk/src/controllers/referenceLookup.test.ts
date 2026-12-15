import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReferenceOption } from "../glide/reference";
import { createReferenceLookup } from "./referenceLookup";

const alice: ReferenceOption = { value: "u1", label: "Alice", fields: {} };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function deferred<T>() {
	let resolve!: (v: T) => void;
	let reject!: (e: unknown) => void;
	const promise = new Promise<T>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
}

describe("createReferenceLookup", () => {
	it("stays inert without a table", async () => {
		const lookup = vi.fn();
		const ctrl = createReferenceLookup({ field: "caller_id", lookup });
		ctrl.setSearch("Al");
		await vi.runAllTimersAsync();
		expect(lookup).not.toHaveBeenCalled();
		expect(ctrl.getState()).toMatchObject({ search: "Al", loading: false });
	});

	it("debounces, then publishes the matches", async () => {
		const lookup = vi.fn().mockResolvedValue([alice]);
		const ctrl = createReferenceLookup({
			table: "incident",
			field: "caller_id",
			sysId: "r1",
			limit: 5,
			lookup,
		});
		ctrl.setSearch("A");
		ctrl.setSearch("Al");
		expect(ctrl.getState().loading).toBe(true);
		await vi.advanceTimersByTimeAsync(249);
		expect(lookup).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(1);
		expect(lookup).toHaveBeenCalledTimes(1);
		expect(lookup).toHaveBeenCalledWith(
			expect.objectContaining({ chars: "Al", sysId: "r1", limit: 5 }),
		);
		await vi.runAllTimersAsync();
		expect(ctrl.getState()).toEqual({
			search: "Al",
			options: [alice],
			loading: false,
			error: null,
		});
	});

	it("clears without a request on a blank search", async () => {
		const lookup = vi.fn().mockResolvedValue([alice]);
		const ctrl = createReferenceLookup({ table: "t", field: "f", lookup });
		ctrl.setSearch("Al");
		await vi.runAllTimersAsync();
		ctrl.setSearch("  ");
		expect(ctrl.getState().options).toEqual([]);
		expect(lookup).toHaveBeenCalledTimes(1);
	});

	it("reports a failure as a message", async () => {
		const lookup = vi.fn().mockRejectedValue("nope");
		const ctrl = createReferenceLookup({ table: "t", field: "f", lookup });
		ctrl.setSearch("x");
		await vi.runAllTimersAsync();
		expect(ctrl.getState()).toMatchObject({
			options: [],
			error: "nope",
			loading: false,
		});
	});

	it("ignores a superseded response", async () => {
		const first = deferred<ReferenceOption[]>();
		const lookup = vi
			.fn()
			.mockReturnValueOnce(first.promise)
			.mockResolvedValueOnce([alice]);
		const ctrl = createReferenceLookup({ table: "t", field: "f", lookup });
		ctrl.setSearch("a");
		await vi.advanceTimersByTimeAsync(250);
		ctrl.setSearch("al");
		await vi.runAllTimersAsync();
		first.resolve([{ value: "old", label: "Old", fields: {} }]);
		await vi.runAllTimersAsync();
		expect(ctrl.getState().options).toEqual([alice]);
	});

	it("re-runs a pending search when the inputs change, not when they're equal", async () => {
		const lookup = vi.fn().mockResolvedValue([alice]);
		const inputs = { table: "t", field: "f", lookup, params: { query: "a" } };
		const ctrl = createReferenceLookup(inputs);
		ctrl.setSearch("x");
		await vi.runAllTimersAsync();
		ctrl.setInputs({ ...inputs, params: { query: "a" } });
		await vi.runAllTimersAsync();
		expect(lookup).toHaveBeenCalledTimes(1);
		ctrl.setInputs({ ...inputs, serializedChanges: '{"company":"c1"}' });
		await vi.runAllTimersAsync();
		expect(lookup).toHaveBeenCalledTimes(2);
	});

	it("cancels a pending request on dispose", async () => {
		const lookup = vi.fn().mockResolvedValue([alice]);
		const ctrl = createReferenceLookup({ table: "t", field: "f", lookup });
		ctrl.setSearch("x");
		ctrl.dispose();
		await vi.runAllTimersAsync();
		expect(lookup).not.toHaveBeenCalled();
	});
});

describe("createReferenceLookup after dispose", () => {
	it("re-runs the current search on the next setInputs", async () => {
		vi.useFakeTimers();
		const lookup = vi.fn().mockResolvedValue([alice]);
		const inputs = { table: "t", field: "f", lookup };
		const ctrl = createReferenceLookup(inputs);
		ctrl.setSearch("x");
		ctrl.dispose();
		ctrl.setInputs(inputs);
		await vi.runAllTimersAsync();
		expect(lookup).toHaveBeenCalledTimes(1);
		expect(ctrl.getState().options).toEqual([alice]);
		vi.useRealTimers();
	});
});
