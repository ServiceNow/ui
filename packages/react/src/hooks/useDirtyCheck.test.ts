import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fieldValuesEqual, useDirtyCheck } from "./useDirtyCheck";

describe("useDirtyCheck", () => {
	it("is not dirty when current equals the baseline", () => {
		const { result } = renderHook(() =>
			useDirtyCheck({ name: "Alice" }, { name: "Alice" }),
		);
		expect(result.current.isDirty).toBe(false);
		expect(result.current.dirtyFields).toEqual([]);
	});

	it("is dirty when a field's value changes", () => {
		const { result } = renderHook(() =>
			useDirtyCheck({ name: "Alice" }, { name: "Bob" }),
		);
		expect(result.current.isDirty).toBe(true);
		expect(result.current.dirtyFields).toEqual(["name"]);
	});

	it("reports only the fields that actually changed", () => {
		const { result } = renderHook(() =>
			useDirtyCheck(
				{ name: "Alice", email: "a@b.com" },
				{ name: "Bob", email: "a@b.com" },
			),
		);
		expect(result.current.dirtyFields).toEqual(["name"]);
	});

	it("treats a field added on the current side as dirty", () => {
		const { result } = renderHook(() => useDirtyCheck({}, { name: "Alice" }));
		expect(result.current.isDirty).toBe(true);
		expect(result.current.dirtyFields).toEqual(["name"]);
	});

	it("treats a field missing from the current side as dirty", () => {
		const { result } = renderHook(() => useDirtyCheck({ name: "Alice" }, {}));
		expect(result.current.isDirty).toBe(true);
		expect(result.current.dirtyFields).toEqual(["name"]);
	});

	it("compares array values by content, not reference", () => {
		const { result } = renderHook(() =>
			useDirtyCheck({ tags: ["a", "b"] }, { tags: ["a", "b"] }),
		);
		expect(result.current.isDirty).toBe(false);
	});

	it("detects a changed array value", () => {
		const { result } = renderHook(() =>
			useDirtyCheck({ tags: ["a", "b"] }, { tags: ["a", "c"] }),
		);
		expect(result.current.isDirty).toBe(true);
		expect(result.current.dirtyFields).toEqual(["tags"]);
	});

	it("treats two empty objects as not dirty", () => {
		const { result } = renderHook(() => useDirtyCheck({}, {}));
		expect(result.current.isDirty).toBe(false);
	});

	it("treats a platform date-time and its datetime-local widget shape as equal", () => {
		const { result } = renderHook(() =>
			useDirtyCheck(
				{ opened_at: "2026-08-18 11:00:00" },
				{ opened_at: "2026-08-18T11:00" },
			),
		);
		expect(result.current.isDirty).toBe(false);
	});

	it("detects a real change between two date-time values", () => {
		const { result } = renderHook(() =>
			useDirtyCheck(
				{ opened_at: "2026-08-18 11:00:00" },
				{ opened_at: "2026-08-18T12:00" },
			),
		);
		expect(result.current.isDirty).toBe(true);
		expect(result.current.dirtyFields).toEqual(["opened_at"]);
	});

	it("treats a time with and without zero seconds as equal", () => {
		const { result } = renderHook(() =>
			useDirtyCheck(
				{ start: "01:30:00", end: "02:00:00" },
				{ start: "01:30", end: "02:00:30" },
			),
		);
		expect(result.current.dirtyFields).toEqual(["end"]);
	});
});

describe("fieldValuesEqual", () => {
	it("compares a date-time field by value", () => {
		expect(
			fieldValuesEqual("2026-08-18 11:00:00", "2026-08-18T11:00", "date-time"),
		).toBe(true);
	});

	it("compares a date field by value", () => {
		expect(fieldValuesEqual("2026-08-18", "2026-08-18 00:00:00", "date")).toBe(
			true,
		);
	});

	it("compares a time field by value", () => {
		expect(fieldValuesEqual("01:30", "01:30:00", "time")).toBe(true);
	});

	it("requires an exact match for a string field without a date or time format", () => {
		expect(fieldValuesEqual("01:30", "01:30:00", undefined)).toBe(false);
		expect(
			fieldValuesEqual("2026-08-18 11:00:00", "2026-08-18T11:00", "email"),
		).toBe(false);
	});

	it("does not compare a time field as a date-time", () => {
		expect(
			fieldValuesEqual("2026-08-18 11:00:00", "2026-08-18T11:00", "time"),
		).toBe(false);
	});

	it("compares arrays by content", () => {
		expect(fieldValuesEqual(["a", "b"], ["a", "b"], undefined)).toBe(true);
	});
});
