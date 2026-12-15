import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", () => ({
	fetchFormActions: vi.fn(),
}));

import { fetchFormActions } from "@servicenow/ui-sdk";
import { useGlideActions } from "./useGlideActions";

const RESULT = { buttons: [], links: [], contextMenu: [] };

beforeEach(() => {
	vi.mocked(fetchFormActions).mockResolvedValue(RESULT);
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useGlideActions", () => {
	it("fetches on mount and exposes the actions", async () => {
		const { result } = renderHook(() =>
			useGlideActions("incident", "abc123", { view: "default" }),
		);
		await waitFor(() => expect(result.current.actions).toBe(RESULT));
		expect(result.current.error).toBeNull();
		expect(vi.mocked(fetchFormActions)).toHaveBeenCalledWith(
			expect.objectContaining({
				table: "incident",
				sysId: "abc123",
				view: "default",
				query: undefined,
				encodedRecord: undefined,
				instance: undefined,
			}),
		);
	});

	it("starts loading when enabled, and idle when not", () => {
		vi.mocked(fetchFormActions).mockReturnValue(new Promise(() => {}));
		expect(
			renderHook(() => useGlideActions("incident", "abc")).result.current
				.loading,
		).toBe(true);
		expect(
			renderHook(() => useGlideActions("incident", "abc", { enabled: false }))
				.result.current.loading,
		).toBe(false);
	});

	it("does not fetch when enabled is false", () => {
		const { result } = renderHook(() =>
			useGlideActions("incident", "abc123", { enabled: false }),
		);
		expect(vi.mocked(fetchFormActions)).not.toHaveBeenCalled();
		expect(result.current.actions).toBeNull();
	});

	it("surfaces an error when the fetch rejects", async () => {
		vi.mocked(fetchFormActions).mockRejectedValue(new Error("boom"));
		const { result } = renderHook(() => useGlideActions("incident", "abc123"));
		await waitFor(() => expect(result.current.error).toBe("boom"));
		expect(result.current.actions).toBeNull();
	});

	it("coerces a non-Error mount rejection to a string", async () => {
		vi.mocked(fetchFormActions).mockRejectedValue("plain string");
		const { result } = renderHook(() => useGlideActions("incident", "abc123"));
		await waitFor(() => expect(result.current.error).toBe("plain string"));
	});

	it("refetches when encodedRecord changes (conditions re-evaluate)", async () => {
		const { rerender } = renderHook(
			({ enc }) =>
				useGlideActions("incident", "abc123", { encodedRecord: enc }),
			{ initialProps: { enc: "enc-1" } },
		);
		await waitFor(() =>
			expect(vi.mocked(fetchFormActions)).toHaveBeenCalledTimes(1),
		);
		rerender({ enc: "enc-2" });
		await waitFor(() =>
			expect(vi.mocked(fetchFormActions)).toHaveBeenCalledTimes(2),
		);
		expect(vi.mocked(fetchFormActions).mock.calls[1][0]).toMatchObject({
			encodedRecord: "enc-2",
		});
	});

	it("reload() refetches on demand", async () => {
		const { result } = renderHook(() => useGlideActions("incident", "abc123"));
		await waitFor(() =>
			expect(vi.mocked(fetchFormActions)).toHaveBeenCalledTimes(1),
		);
		await act(async () => {
			await result.current.reload();
		});
		expect(vi.mocked(fetchFormActions)).toHaveBeenCalledTimes(2);
	});

	it("reload() surfaces an Error message", async () => {
		const { result } = renderHook(() => useGlideActions("incident", "abc123"));
		await waitFor(() => expect(result.current.actions).toBe(RESULT));
		vi.mocked(fetchFormActions).mockRejectedValueOnce(new Error("reload boom"));
		await act(async () => {
			await result.current.reload();
		});
		expect(result.current.error).toBe("reload boom");
	});

	it("reload() coerces a non-Error rejection to a string", async () => {
		const { result } = renderHook(() => useGlideActions("incident", "abc123"));
		await waitFor(() => expect(result.current.actions).toBe(RESULT));
		vi.mocked(fetchFormActions).mockRejectedValueOnce("reload string");
		await act(async () => {
			await result.current.reload();
		});
		expect(result.current.error).toBe("reload string");
	});

	it("reload() passes an omitted sysId through", async () => {
		const { result } = renderHook(() => useGlideActions("incident"));
		await waitFor(() =>
			expect(vi.mocked(fetchFormActions)).toHaveBeenCalledTimes(1),
		);
		await act(async () => {
			await result.current.reload();
		});
		expect(vi.mocked(fetchFormActions).mock.calls[1][0]).toMatchObject({
			sysId: undefined,
		});
	});

	it("ignores a stale resolved fetch after deps change", async () => {
		let resolveStale!: (v: typeof RESULT) => void;
		const stale = { buttons: [{}], links: [], contextMenu: [] };
		vi.mocked(fetchFormActions)
			.mockImplementationOnce(
				() =>
					new Promise((res) => {
						resolveStale = res as (v: typeof RESULT) => void;
					}),
			)
			.mockResolvedValue(RESULT);
		const { rerender, result } = renderHook(
			({ enc }) =>
				useGlideActions("incident", "abc123", { encodedRecord: enc }),
			{ initialProps: { enc: "e1" } },
		);
		// Change deps so the first effect is cleaned up (cancelled) before it resolves.
		rerender({ enc: "e2" });
		await waitFor(() => expect(result.current.actions).toBe(RESULT));
		// Resolving the stale first fetch must not overwrite the current result.
		await act(async () => {
			resolveStale(stale as unknown as typeof RESULT);
		});
		expect(result.current.actions).toBe(RESULT);
	});

	it("ignores a stale rejected fetch after deps change", async () => {
		let rejectStale!: (e: unknown) => void;
		vi.mocked(fetchFormActions)
			.mockImplementationOnce(
				() =>
					new Promise((_res, rej) => {
						rejectStale = rej;
					}),
			)
			.mockResolvedValue(RESULT);
		const { rerender, result } = renderHook(
			({ enc }) =>
				useGlideActions("incident", "abc123", { encodedRecord: enc }),
			{ initialProps: { enc: "e1" } },
		);
		rerender({ enc: "e2" });
		await waitFor(() => expect(result.current.actions).toBe(RESULT));
		await act(async () => {
			rejectStale(new Error("stale"));
		});
		// A stale rejection must not surface as an error.
		expect(result.current.error).toBeNull();
	});

	it("ignores a reload captured before the sysId changed", async () => {
		const current = { buttons: [], links: [], contextMenu: [] };
		const { result, rerender } = renderHook(
			({ sysId }) => useGlideActions("incident", sysId),
			{ initialProps: { sysId: "old" } },
		);
		await waitFor(() => expect(result.current.actions).toBe(RESULT));
		const reloadOfOld = result.current.reload;
		vi.mocked(fetchFormActions).mockResolvedValue(current);
		rerender({ sysId: "new" });
		await waitFor(() => expect(result.current.actions).toBe(current));
		vi.mocked(fetchFormActions).mockResolvedValue(RESULT);
		await act(async () => {
			await reloadOfOld();
		});
		expect(result.current.actions).toBe(current);
	});

	it("ignores a reload captured before the hook was disabled", async () => {
		const { result, rerender } = renderHook(
			({ enabled }) => useGlideActions("incident", "abc123", { enabled }),
			{ initialProps: { enabled: true } },
		);
		await waitFor(() => expect(result.current.actions).toBe(RESULT));
		const reloadWhileEnabled = result.current.reload;
		rerender({ enabled: false });
		expect(result.current.actions).toBeNull();
		vi.mocked(fetchFormActions).mockClear();
		await act(async () => {
			await reloadWhileEnabled();
		});
		expect(vi.mocked(fetchFormActions)).not.toHaveBeenCalled();
		expect(result.current.actions).toBeNull();
	});

	it("reload() clears actions instead of fetching when disabled", async () => {
		const { result } = renderHook(() =>
			useGlideActions("incident", "abc123", { enabled: false }),
		);
		await act(async () => {
			await result.current.reload();
		});
		expect(vi.mocked(fetchFormActions)).not.toHaveBeenCalled();
		expect(result.current.actions).toBeNull();
	});

	it("passes an omitted sysId through", async () => {
		renderHook(() => useGlideActions("incident"));
		await waitFor(() =>
			expect(vi.mocked(fetchFormActions)).toHaveBeenCalledWith(
				expect.objectContaining({
					table: "incident",
					sysId: undefined,
					instance: undefined,
				}),
			),
		);
	});
});
