import { describe, expect, it, vi } from "vitest";
import {
	applyDirtyChanges,
	createDirtyTracker,
	diffFields,
	fieldsEqual,
} from "./dirty";

describe("fieldsEqual", () => {
	it("compares primitives by Object.is", () => {
		expect(fieldsEqual("a", "a")).toBe(true);
		expect(fieldsEqual(1, "1")).toBe(false);
		expect(fieldsEqual(Number.NaN, Number.NaN)).toBe(true);
	});

	it("treats equivalent date-time spellings as equal", () => {
		expect(fieldsEqual("2026-08-18 11:00:00", "2026-08-18T11:00")).toBe(true);
	});

	it("compares objects by content", () => {
		expect(fieldsEqual(["a", "b"], ["a", "b"])).toBe(true);
		expect(fieldsEqual({ a: 1 }, { a: 2 })).toBe(false);
		expect(fieldsEqual(null, {})).toBe(false);
	});
});

describe("diffFields", () => {
	it("reports keys that differ on either side", () => {
		expect(diffFields({ a: 1, b: 2 }, { a: 1, b: 3, c: 4 })).toEqual([
			"b",
			"c",
		]);
	});
});

describe("applyDirtyChanges", () => {
	it("returns the same set when nothing flips", () => {
		const prev = { a: true } as const;
		expect(applyDirtyChanges(prev, { a: 1 }, { a: 2 })).toBe(prev);
	});

	it("adds and clears fields against the baseline", () => {
		const next = applyDirtyChanges({ a: true }, { a: 1, b: 1 }, { a: 1, b: 2 });
		expect(next).toEqual({ b: true });
	});
});

describe("createDirtyTracker", () => {
	it("tracks changes and notifies only on a flip", () => {
		const tracker = createDirtyTracker({ name: "Ann" });
		const listener = vi.fn();
		tracker.subscribe(listener);
		tracker.markChanged({ name: "Bo" });
		tracker.markChanged({ name: "Bob" });
		expect(listener).toHaveBeenCalledTimes(1);
		expect(tracker.getState()).toEqual({
			isDirty: true,
			dirtyFields: ["name"],
		});
		tracker.markChanged({ name: "Ann" });
		expect(tracker.getState().isDirty).toBe(false);
	});

	it("rebases to a new baseline", () => {
		const tracker = createDirtyTracker({ name: "Ann" });
		tracker.markChanged({ name: "Bo" });
		tracker.rebase({ name: "Bo" });
		expect(tracker.getState().isDirty).toBe(false);
		tracker.markChanged({ name: "Bo" });
		expect(tracker.getState().isDirty).toBe(false);
	});

	it("doesn't notify on a rebase of a clean tracker", () => {
		const tracker = createDirtyTracker();
		const listener = vi.fn();
		tracker.subscribe(listener);
		tracker.rebase({ a: 1 });
		expect(listener).not.toHaveBeenCalled();
	});
});
