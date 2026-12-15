import { act, render, renderHook, waitFor } from "@testing-library/react";
import { createElement, Suspense, useLayoutEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return {
		...actual,
		loadGlideList: vi.fn(),
	};
});

import type { ListRecord } from "@servicenow/ui-sdk";
import { loadGlideList } from "@servicenow/ui-sdk";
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
	appliedSort: { field: "number", dir: "desc" as const },
};

beforeEach(() => {
	vi.mocked(loadGlideList).mockResolvedValue(mockResult);
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useGlideList", () => {
	it("doesn't fetch when a retained reload is called as the list is replaced", async () => {
		let retained: (() => Promise<void>) | undefined;
		function List() {
			retained = useGlideList("incident").reload;
			return null;
		}
		function Replacement() {
			useLayoutEffect(() => {
				void retained?.();
			}, []);
			return null;
		}
		const { rerender } = render(createElement(List));
		await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(1));
		vi.mocked(loadGlideList).mockClear();
		rerender(createElement(Replacement));
		expect(loadGlideList).not.toHaveBeenCalled();
	});

	it("runs a reload called while Suspense hides the list once it shows again", async () => {
		let retained: (() => Promise<void>) | undefined;
		function List() {
			retained = useGlideList("incident").reload;
			return null;
		}
		const never = new Promise<never>(() => {});
		function Gate({ suspend }: { suspend: boolean }) {
			if (suspend) throw never;
			return null;
		}
		const tree = (suspend: boolean) =>
			createElement(
				Suspense,
				{ fallback: null },
				createElement(List),
				createElement(Gate, { suspend }),
			);
		const { rerender } = render(tree(false));
		await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(1));
		vi.mocked(loadGlideList).mockClear();
		await act(async () => rerender(tree(true)));
		await act(() => retained?.() ?? Promise.resolve());
		expect(loadGlideList).not.toHaveBeenCalled();
		await act(async () => rerender(tree(false)));
		await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(1));
	});

	it("doesn't fetch when a retained reload is called after unmount", async () => {
		const { result, unmount } = renderHook(() => useGlideList("incident"));
		await waitFor(() => expect(result.current.records).not.toBeNull());
		const { reload } = result.current;
		unmount();
		vi.mocked(loadGlideList).mockClear();
		await act(() => reload());
		expect(loadGlideList).not.toHaveBeenCalled();
	});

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

		it("sets appliedSort from the result", async () => {
			const { result } = renderHook(() => useGlideList("incident"));
			await waitFor(() =>
				expect(result.current.appliedSort).toEqual({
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
					expect.objectContaining({
						table: "incident",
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

	describe("reload", () => {
		it("re-runs the same fetch with unchanged table/options when called", async () => {
			const { result } = renderHook(() =>
				useGlideList("incident", { limit: 25 }),
			);
			await waitFor(() =>
				expect(vi.mocked(loadGlideList)).toHaveBeenCalledOnce(),
			);
			await act(async () => {
				await result.current.reload();
			});
			expect(vi.mocked(loadGlideList)).toHaveBeenCalledTimes(2);
			expect(vi.mocked(loadGlideList)).toHaveBeenLastCalledWith(
				expect.objectContaining({ table: "incident", limit: 25 }),
			);
		});

		it("keeps the same function across option changes", async () => {
			const { result, rerender } = renderHook(
				({ offset }) => useGlideList("incident", { offset }),
				{ initialProps: { offset: 0 } },
			);
			const first = result.current.reload;
			rerender({ offset: 20 });
			expect(result.current.reload).toBe(first);
		});

		it("fetches the current page when called from an earlier render", async () => {
			const { result, rerender } = renderHook(
				({ offset }) => useGlideList("incident", { offset }),
				{ initialProps: { offset: 0 } },
			);
			await waitFor(() => expect(result.current.loading).toBe(false));
			// e.g. a delete started on page 1 that settles after the user paged.
			const staleReload = result.current.reload;
			rerender({ offset: 20 });
			await waitFor(() => expect(result.current.loading).toBe(false));
			await act(async () => {
				await staleReload();
			});
			expect(vi.mocked(loadGlideList)).toHaveBeenLastCalledWith(
				expect.objectContaining({ offset: 20 }),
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
