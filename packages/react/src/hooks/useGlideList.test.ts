import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return {
		...actual,
		loadGlideList: vi.fn(),
	};
});

import type { ListRecord } from "@servicenow/core-components";
import { loadGlideList } from "@servicenow/core-components";
import { useGlideList } from "./useGlideList";

function makeRecord(sysId: string): ListRecord {
	return { sysId, fields: { number: { value: sysId, displayValue: sysId } } };
}

const mockResult = {
	records: [makeRecord("INC001"), makeRecord("INC002")],
	total: 2,
	columns: [
		{ name: "number", label: "Number", internalType: "string", sortable: true },
	],
	tableLabel: "Incident",
	defaultSort: { field: "number", dir: "desc" as const },
};

beforeEach(() => {
	vi.mocked(loadGlideList).mockResolvedValue(mockResult);
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useGlideList", () => {
	describe("initial state", () => {
		it("starts with records = null and loading = true", () => {
			vi.mocked(loadGlideList).mockReturnValue(new Promise(() => {}));
			const { result } = renderHook(() => useGlideList("incident"));
			expect(result.current.records).toBeNull();
			expect(result.current.loading).toBe(true);
		});

		it("starts with error = null", () => {
			vi.mocked(loadGlideList).mockReturnValue(new Promise(() => {}));
			const { result } = renderHook(() => useGlideList("incident"));
			expect(result.current.error).toBeNull();
		});
	});

	describe("successful load", () => {
		it("sets records once loadGlideList resolves", async () => {
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() => expect(result.current.records).not.toBeNull());
			expect(result.current.records).toEqual(mockResult.records);
		});

		it("sets total from the result", async () => {
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() => expect(result.current.total).toBe(2));
		});

		it("sets columns from the result", async () => {
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() =>
				expect(result.current.columns).toEqual(mockResult.columns),
			);
		});

		it("sets tableLabel from the result", async () => {
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() => expect(result.current.tableLabel).toBe("Incident"));
		});

		it("sets defaultSort from the result", async () => {
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() =>
				expect(result.current.defaultSort).toEqual({
					field: "number",
					dir: "desc",
				}),
			);
		});

		it("sets loading to false after resolving", async () => {
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() => expect(result.current.loading).toBe(false));
		});

		it("calls loadGlideList with the table and options", async () => {
			renderHook(() =>
				useGlideList("incident", { query: "active=true", limit: 25 }),
			);
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledWith(
					"incident",
					expect.objectContaining({
						query: "active=true",
						limit: 25,
						instance: undefined,
					}),
				),
			);
		});
	});

	describe("error handling", () => {
		it("sets error when loadGlideList rejects", async () => {
			vi.mocked(loadGlideList).mockRejectedValue(new Error("Fetch failed"));
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() => expect(result.current.error).toBe("Fetch failed"));
		});

		it("sets loading to false on error", async () => {
			vi.mocked(loadGlideList).mockRejectedValue(new Error("Fetch failed"));
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() => expect(result.current.loading).toBe(false));
		});

		it("coerces non-Error rejections to strings", async () => {
			vi.mocked(loadGlideList).mockRejectedValue("plain error");
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() => expect(result.current.error).toBe("plain error"));
		});
	});

	describe("options stability", () => {
		it("does not re-fetch when an inline options object has the same values", async () => {
			const { rerender } = renderHook(
				({ limit }) => useGlideList("incident", { limit }),
				{ initialProps: { limit: 25 } },
			);
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledOnce(),
			);
			rerender({ limit: 25 });
			expect(vi.mocked(loadGlideList)).toHaveBeenCalledOnce();
		});

		it("re-fetches when the table changes", async () => {
			const { rerender } = renderHook(({ table }) => useGlideList(table), {
				initialProps: { table: "incident" },
			});
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledOnce(),
			);
			rerender({ table: "sys_user" });
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledTimes(2),
			);
		});

		it("re-fetches when options change", async () => {
			const { rerender } = renderHook(
				({ offset }) => useGlideList("incident", { offset }),
				{ initialProps: { offset: 0 } },
			);
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledOnce(),
			);
			rerender({ offset: 25 });
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledTimes(2),
			);
		});
	});

	describe("refetch", () => {
		it("re-runs the same fetch with unchanged table/options when called", async () => {
			const { result } = renderHook(() =>
				useGlideList("incident", { limit: 25 }),
			);
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledOnce(),
			);
			act(() => {
				result.current.refetch();
			});
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledTimes(2),
			);
			expect(vi.mocked(loadGlideList)).toHaveBeenLastCalledWith(
				"incident",
				expect.objectContaining({ limit: 25 }),
			);
		});
	});

	describe("cancellation", () => {
		it("ignores a resolved fetch after the component unmounts", async () => {
			let resolve!: (v: typeof mockResult) => void;
			vi.mocked(loadGlideList).mockReturnValue(
				new Promise((res) => {
					resolve = res;
				}),
			);

			const { result, unmount } = renderHook(() => useGlideList("incident"));
			unmount();
			resolve(mockResult);
			// records should remain null because update was cancelled
			expect(result.current.records).toBeNull();
		});

		it("ignores an error from a fetch that fired before unmount", async () => {
			let reject!: (e: unknown) => void;
			vi.mocked(loadGlideList).mockReturnValue(
				new Promise((_, rej) => {
					reject = rej;
				}),
			);

			const { result, unmount } = renderHook(() => useGlideList("incident"));
			unmount();
			reject(new Error("Late error"));
			// error should remain null because update was cancelled
			expect(result.current.error).toBeNull();
		});
	});
});
