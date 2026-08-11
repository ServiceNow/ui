import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useDirtyFields } from "./useDirtyFields";

describe("useDirtyFields", () => {
	it("starts clean", () => {
		const { result } = renderHook(() => useDirtyFields({ name: "Alice" }));
		expect(result.current.isDirty).toBe(false);
		expect(result.current.dirtyFields).toEqual([]);
	});

	it("tracks a field that differs from the baseline", () => {
		const { result } = renderHook(() =>
			useDirtyFields({ name: "Alice", email: "a@b.com" }),
		);
		act(() => result.current.markChanged({ name: "Bob" }));
		expect(result.current.isDirty).toBe(true);
		expect(result.current.dirtyFields).toEqual(["name"]);
	});

	it("clears a field changed back to its baseline value", () => {
		const { result } = renderHook(() => useDirtyFields({ name: "Alice" }));
		act(() => result.current.markChanged({ name: "Bob" }));
		act(() => result.current.markChanged({ name: "Alice" }));
		expect(result.current.isDirty).toBe(false);
		expect(result.current.dirtyFields).toEqual([]);
	});

	it("folds a batch of changes in, tracking only those that differ", () => {
		const { result } = renderHook(() =>
			useDirtyFields({ impact: "3", priority: "5" }),
		);
		act(() => result.current.markChanged({ impact: "1", priority: "5" }));
		expect(result.current.dirtyFields).toEqual(["impact"]);
	});

	it("compares by content, not reference", () => {
		const { result } = renderHook(() => useDirtyFields({ tags: ["a", "b"] }));
		act(() => result.current.markChanged({ tags: ["a", "b"] }));
		expect(result.current.isDirty).toBe(false);
		act(() => result.current.markChanged({ tags: ["a", "c"] }));
		expect(result.current.dirtyFields).toEqual(["tags"]);
	});

	it("treats a value absent from the baseline as dirty", () => {
		const { result } = renderHook(() => useDirtyFields());
		act(() => result.current.markChanged({ name: "Alice" }));
		expect(result.current.dirtyFields).toEqual(["name"]);
	});

	it("rebase adopts the new values as the baseline and forgets what was dirty", () => {
		const { result } = renderHook(() => useDirtyFields({ name: "Alice" }));
		act(() => result.current.markChanged({ name: "Bob" }));
		act(() => result.current.rebase({ name: "Bob" }));
		expect(result.current.isDirty).toBe(false);
		// Alice is now a change away from the baseline, not a return to it.
		act(() => result.current.markChanged({ name: "Alice" }));
		expect(result.current.dirtyFields).toEqual(["name"]);
	});

	it("keeps markChanged and rebase identity-stable across updates", () => {
		const { result } = renderHook(() => useDirtyFields({ name: "Alice" }));
		const { markChanged, rebase } = result.current;
		act(() => result.current.markChanged({ name: "Bob" }));
		expect(result.current.markChanged).toBe(markChanged);
		expect(result.current.rebase).toBe(rebase);
	});

	it("does not hand out a new result when a change does not flip a field's state", () => {
		const { result } = renderHook(() => useDirtyFields({ name: "Alice" }));
		act(() => result.current.markChanged({ name: "Bob" }));
		const dirty = result.current;
		// Still dirty, still the same field — nothing for consumers to re-render on.
		act(() => result.current.markChanged({ name: "Bobby" }));
		expect(result.current).toBe(dirty);
	});
});
