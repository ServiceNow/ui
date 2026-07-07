import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", () => ({
	updateRecord: vi.fn(),
	insertRecord: vi.fn(),
}));

import { insertRecord, updateRecord } from "@servicenow/core-components";
import { useGlideSubmit } from "./useGlideSubmit";

beforeEach(() => {
	vi.mocked(updateRecord).mockResolvedValue(undefined as never);
	vi.mocked(insertRecord).mockResolvedValue({ sys_id: "new123" });
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useGlideSubmit", () => {
	describe("initial state", () => {
		it("starts with status = idle and error = null", () => {
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));
			expect(result.current.status).toBe("idle");
			expect(result.current.error).toBeNull();
		});
	});

	describe("successful submit", () => {
		it("calls updateRecord with the given table, sysId, and data", async () => {
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));
			await act(async () => {
				await result.current.submit({ state: "1", priority: "2" });
			});
			expect(vi.mocked(updateRecord)).toHaveBeenCalledWith(
				"incident",
				"abc123",
				{ state: "1", priority: "2" },
			);
		});

		it("sets status to saving then back to idle", async () => {
			let resolve!: () => void;
			vi.mocked(updateRecord).mockReturnValue(
				new Promise<never>((res) => {
					resolve = () => res(undefined as never);
				}),
			);

			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));

			// Fire submit without awaiting so the pending promise keeps status = saving
			act(() => {
				result.current.submit({ state: "1" });
			});

			await waitFor(() => expect(result.current.status).toBe("saving"));

			resolve();
			await waitFor(() => expect(result.current.status).toBe("idle"));
		});

		it("clears a prior error on a successful submit", async () => {
			vi.mocked(updateRecord).mockRejectedValueOnce(new Error("First failure"));
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));

			// First call fails; fire-and-forget so the re-throw doesn't escape act
			act(() => {
				result.current.submit({}).catch(() => {});
			});
			await waitFor(() => expect(result.current.error).toBe("First failure"));

			// Second call succeeds
			vi.mocked(updateRecord).mockResolvedValue(undefined as never);
			await act(async () => {
				await result.current.submit({});
			});
			expect(result.current.error).toBeNull();
			expect(result.current.status).toBe("idle");
		});
	});

	describe("create mode (new record)", () => {
		it("inserts and returns the new sysId when sysId is empty", async () => {
			const { result } = renderHook(() => useGlideSubmit("incident", ""));
			let res: { sysId?: string } | undefined;
			await act(async () => {
				res = await result.current.submit({ short_description: "New" });
			});
			expect(vi.mocked(insertRecord)).toHaveBeenCalledWith("incident", {
				short_description: "New",
			});
			expect(vi.mocked(updateRecord)).not.toHaveBeenCalled();
			expect(res).toEqual({ sysId: "new123" });
		});

		it("treats the '-1' sentinel as a new record", async () => {
			const { result } = renderHook(() => useGlideSubmit("incident", "-1"));
			await act(async () => {
				await result.current.submit({ short_description: "New" });
			});
			expect(vi.mocked(insertRecord)).toHaveBeenCalled();
		});

		it("updates (not inserts) and returns no sysId for an existing record", async () => {
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));
			let res: { sysId?: string } | undefined;
			await act(async () => {
				res = await result.current.submit({ state: "2" });
			});
			expect(vi.mocked(insertRecord)).not.toHaveBeenCalled();
			expect(res).toEqual({});
		});
	});

	describe("error handling", () => {
		it("sets status to error when updateRecord rejects", async () => {
			vi.mocked(updateRecord).mockRejectedValue(new Error("Save failed"));
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));
			act(() => {
				result.current.submit({}).catch(() => {});
			});
			await waitFor(() => expect(result.current.status).toBe("error"));
		});

		it("sets error message when updateRecord rejects with an Error", async () => {
			vi.mocked(updateRecord).mockRejectedValue(new Error("Server error"));
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));
			act(() => {
				result.current.submit({}).catch(() => {});
			});
			await waitFor(() => expect(result.current.error).toBe("Server error"));
		});

		it("coerces non-Error rejections to strings", async () => {
			vi.mocked(updateRecord).mockRejectedValue("string error");
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));
			act(() => {
				result.current.submit({}).catch(() => {});
			});
			await waitFor(() => expect(result.current.error).toBe("string error"));
		});

		it("re-throws the error so the caller can handle it", async () => {
			vi.mocked(updateRecord).mockRejectedValue(new Error("Re-thrown"));
			const { result } = renderHook(() => useGlideSubmit("incident", "abc123"));
			let caughtError: unknown;
			await act(async () => {
				try {
					await result.current.submit({});
				} catch (e) {
					caughtError = e;
				}
			});
			expect(caughtError).toBeInstanceOf(Error);
			expect((caughtError as Error).message).toBe("Re-thrown");
		});
	});

	describe("table and sysId binding", () => {
		it("uses the current table and sysId at call time", async () => {
			const { result, rerender } = renderHook(
				({ table, sysId }) => useGlideSubmit(table, sysId),
				{ initialProps: { table: "incident", sysId: "abc" } },
			);
			rerender({ table: "sys_user", sysId: "xyz" });
			await act(async () => {
				await result.current.submit({ name: "Alice" });
			});
			expect(vi.mocked(updateRecord)).toHaveBeenCalledWith("sys_user", "xyz", {
				name: "Alice",
			});
		});
	});
});
