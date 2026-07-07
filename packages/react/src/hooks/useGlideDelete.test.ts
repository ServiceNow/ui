import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", () => ({
	deleteRecord: vi.fn(),
}));

import { deleteRecord } from "@servicenow/core-components";
import { useGlideDelete } from "./useGlideDelete";

beforeEach(() => {
	vi.mocked(deleteRecord).mockResolvedValue(undefined as never);
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useGlideDelete", () => {
	it("starts with status = idle and error = null", () => {
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		expect(result.current.status).toBe("idle");
		expect(result.current.error).toBeNull();
	});

	it("calls deleteRecord with the given table and sysId", async () => {
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		await act(async () => {
			await result.current.remove();
		});
		expect(vi.mocked(deleteRecord)).toHaveBeenCalledWith("incident", "abc123");
	});

	it("sets status to deleting then back to idle", async () => {
		let resolve!: () => void;
		vi.mocked(deleteRecord).mockReturnValue(
			new Promise<never>((res) => {
				resolve = () => res(undefined as never);
			}),
		);
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		act(() => {
			result.current.remove();
		});
		await waitFor(() => expect(result.current.status).toBe("deleting"));
		resolve();
		await waitFor(() => expect(result.current.status).toBe("idle"));
	});

	it("sets status to error and the message when deleteRecord rejects", async () => {
		vi.mocked(deleteRecord).mockRejectedValue(new Error("Delete failed"));
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		act(() => {
			result.current.remove().catch(() => {});
		});
		await waitFor(() => expect(result.current.status).toBe("error"));
		expect(result.current.error).toBe("Delete failed");
	});

	it("coerces non-Error rejections to strings", async () => {
		vi.mocked(deleteRecord).mockRejectedValue("boom");
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		act(() => {
			result.current.remove().catch(() => {});
		});
		await waitFor(() => expect(result.current.error).toBe("boom"));
	});

	it("re-throws so the caller can handle it", async () => {
		vi.mocked(deleteRecord).mockRejectedValue(new Error("Re-thrown"));
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		let caught: unknown;
		await act(async () => {
			try {
				await result.current.remove();
			} catch (e) {
				caught = e;
			}
		});
		expect((caught as Error).message).toBe("Re-thrown");
	});

	it("clears a prior error on a successful delete", async () => {
		vi.mocked(deleteRecord).mockRejectedValueOnce(new Error("First failure"));
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		act(() => {
			result.current.remove().catch(() => {});
		});
		await waitFor(() => expect(result.current.error).toBe("First failure"));
		await act(async () => {
			await result.current.remove();
		});
		expect(result.current.error).toBeNull();
		expect(result.current.status).toBe("idle");
	});
});
