import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return {
		...actual,
		lookupReferences: vi.fn(),
		getReferenceQueryParams: vi.fn().mockReturnValue({}),
		serializeReferenceChanges: vi.fn().mockReturnValue(""),
	};
});

import {
	getReferenceQueryParams,
	lookupReferences,
	serializeReferenceChanges,
} from "@servicenow/core-components";
import { useReferenceLookup } from "./useReferenceLookup";

const mockOptions = [
	{ value: "user1", label: "Alice", fields: {} },
	{ value: "user2", label: "Bob", fields: {} },
];

beforeEach(() => {
	vi.mocked(lookupReferences).mockResolvedValue(mockOptions);
	vi.mocked(getReferenceQueryParams).mockReturnValue({});
	vi.mocked(serializeReferenceChanges).mockReturnValue("");
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useReferenceLookup", () => {
	const baseOpts = {
		table: "incident",
		field: "caller_id",
		schema: { "x-snc-reference": { table: "sys_user" } } as never,
	};

	describe("initial state", () => {
		it("starts with an empty search, no options, not loading, no error", () => {
			const { result } = renderHook(() => useReferenceLookup(baseOpts));
			expect(result.current.search).toBe("");
			expect(result.current.options).toEqual([]);
			expect(result.current.loading).toBe(false);
			expect(result.current.error).toBeNull();
		});
	});

	describe("when table is absent", () => {
		it("stays idle and returns no options even when search is set", async () => {
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, table: undefined }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(result.current.options).toEqual([]);
			expect(vi.mocked(lookupReferences)).not.toHaveBeenCalled();
		});
	});

	describe("setSearch", () => {
		it("exposes the typed value via search", () => {
			const { result } = renderHook(() => useReferenceLookup(baseOpts));
			act(() => {
				result.current.setSearch("Alice");
			});
			expect(result.current.search).toBe("Alice");
		});

		it("does not fetch when search is empty after trimming", async () => {
			const { result } = renderHook(() => useReferenceLookup(baseOpts));
			act(() => {
				result.current.setSearch("   ");
			});
			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(vi.mocked(lookupReferences)).not.toHaveBeenCalled();
		});

		it("clears options when search is reset to empty", async () => {
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.options).toEqual(mockOptions));
			act(() => {
				result.current.setSearch("");
			});
			await waitFor(() => expect(result.current.options).toEqual([]));
		});
	});

	describe("successful fetch", () => {
		it("calls lookupReferences after the debounce", async () => {
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() =>
				expect(vi.mocked(lookupReferences)).toHaveBeenCalled(),
			);
		});

		it("populates options with the result", async () => {
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.options).toEqual(mockOptions));
		});

		it("sets loading to false after resolving", async () => {
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.loading).toBe(false));
		});

		it("passes field, sysId, and limit to lookupReferences", async () => {
			const { result } = renderHook(() =>
				useReferenceLookup({
					...baseOpts,
					sysId: "rec123",
					limit: 10,
					debounceMs: 0,
				}),
			);
			act(() => {
				result.current.setSearch("Bob");
			});
			await waitFor(() =>
				expect(vi.mocked(lookupReferences)).toHaveBeenCalledWith(
					expect.objectContaining({
						field: "caller_id",
						sysId: "rec123",
						limit: 10,
						chars: "Bob",
						instance: undefined,
					}),
				),
			);
		});
	});

	describe("error handling", () => {
		it("sets error when lookupReferences rejects", async () => {
			vi.mocked(lookupReferences).mockRejectedValue(new Error("Lookup failed"));
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.error).toBe("Lookup failed"));
		});

		it("coerces a non-Error rejection to a string", async () => {
			vi.mocked(lookupReferences).mockRejectedValue("plain string error");
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() =>
				expect(result.current.error).toBe("plain string error"),
			);
		});

		it("sets options to empty on error", async () => {
			vi.mocked(lookupReferences).mockRejectedValue(new Error("Error"));
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.options).toEqual([]));
		});

		it("sets loading to false on error", async () => {
			vi.mocked(lookupReferences).mockRejectedValue(new Error("Error"));
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.loading).toBe(false));
		});

		it("clears error on a successful fetch after an error", async () => {
			vi.mocked(lookupReferences).mockRejectedValueOnce(new Error("Error"));
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);
			act(() => {
				result.current.setSearch("Alice");
			});
			await waitFor(() => expect(result.current.error).not.toBeNull());

			vi.mocked(lookupReferences).mockResolvedValue(mockOptions);
			act(() => {
				result.current.setSearch("Bob");
			});
			await waitFor(() => expect(result.current.error).toBeNull());
		});
	});

	describe("formData serialization", () => {
		it("calls serializeReferenceChanges with the formData", () => {
			const formData = { company: "sn123" };
			renderHook(() => useReferenceLookup({ ...baseOpts, formData }));
			expect(vi.mocked(serializeReferenceChanges)).toHaveBeenCalledWith(
				formData,
			);
		});
	});

	describe("debouncing", () => {
		it("cancels the previous timer when search changes rapidly", async () => {
			vi.useFakeTimers();
			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 250 }),
			);

			act(() => {
				result.current.setSearch("A");
			});
			act(() => {
				result.current.setSearch("Al");
			});
			act(() => {
				result.current.setSearch("Ali");
			});

			// Only the last search should fire the request
			await act(async () => {
				vi.advanceTimersByTime(300);
			});
			expect(vi.mocked(lookupReferences)).toHaveBeenCalledOnce();
			expect(vi.mocked(lookupReferences)).toHaveBeenCalledWith(
				expect.objectContaining({ chars: "Ali", instance: undefined }),
			);
			vi.useRealTimers();
		});
	});

	describe("stale request handling", () => {
		it("ignores a success response from a superseded request", async () => {
			vi.useFakeTimers();

			let resolveFirst!: (v: typeof mockOptions) => void;
			let resolveSecond!: (v: typeof mockOptions) => void;
			vi.mocked(lookupReferences)
				.mockReturnValueOnce(
					new Promise((res) => {
						resolveFirst = res;
					}),
				)
				.mockReturnValueOnce(
					new Promise((res) => {
						resolveSecond = res;
					}),
				);

			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);

			// Fire two searches in sequence
			act(() => {
				result.current.setSearch("A");
			});
			await act(async () => {
				vi.advanceTimersByTime(10);
			});
			act(() => {
				result.current.setSearch("Al");
			});
			await act(async () => {
				vi.advanceTimersByTime(10);
			});

			// Resolve the second (newer) request first, then the first (stale)
			const freshOptions = [{ value: "u2", label: "Bob", fields: {} }];
			await act(async () => {
				resolveSecond(freshOptions);
			});
			await act(async () => {
				resolveFirst(mockOptions);
			});

			// Should show the result of the second (non-stale) request
			expect(result.current.options).toEqual(freshOptions);
			vi.useRealTimers();
		});

		it("ignores an error from a superseded request", async () => {
			vi.useFakeTimers();

			let rejectFirst!: (e: unknown) => void;
			let resolveSecond!: (v: typeof mockOptions) => void;
			vi.mocked(lookupReferences)
				.mockReturnValueOnce(
					new Promise((_, rej) => {
						rejectFirst = rej;
					}),
				)
				.mockReturnValueOnce(
					new Promise((res) => {
						resolveSecond = res;
					}),
				);

			const { result } = renderHook(() =>
				useReferenceLookup({ ...baseOpts, debounceMs: 0 }),
			);

			act(() => {
				result.current.setSearch("A");
			});
			await act(async () => {
				vi.advanceTimersByTime(10);
			});
			act(() => {
				result.current.setSearch("Al");
			});
			await act(async () => {
				vi.advanceTimersByTime(10);
			});

			// Resolve second first, then reject first (stale)
			const freshOptions = [{ value: "u1", label: "Alice", fields: {} }];
			await act(async () => {
				resolveSecond(freshOptions);
			});
			await act(async () => {
				rejectFirst(new Error("stale error"));
			});

			// Error from the stale request should be ignored
			expect(result.current.error).toBeNull();
			expect(result.current.options).toEqual(freshOptions);
			vi.useRealTimers();
		});
	});
});
