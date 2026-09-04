import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * `toGlideWriteError` stays real — normalizing a rejection into a
 * {@link GlideWriteError} is part of the hook's contract, so mocking it would
 * remove what these tests check.
 */
vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return { ...actual, deleteRecord: vi.fn() };
});

import {
	deleteRecord,
	type GlideWriteError,
	GlideWriteFailure,
} from "@servicenow/core-components";
import { useGlideDelete } from "./useGlideDelete";

/** A delete blocked by a business rule, as core normalizes it. */
function blockedDelete(
	serverMessages?: GlideWriteError["serverMessages"],
): GlideWriteFailure {
	return new GlideWriteFailure({
		kind: "business-rule-abort",
		message: "This change was blocked by a rule on the server.",
		detail:
			"Operation against file 'incident' was aborted by Business Rule 'Block delete^abc'. Business Rule Stack:Block delete",
		businessRule: "Block delete",
		status: 403,
		...(serverMessages ? { serverMessages } : {}),
		cause: new Error("Request failed with status code 403"),
	});
}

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
		expect(vi.mocked(deleteRecord)).toHaveBeenCalledWith(
			expect.objectContaining({
				table: "incident",
				sysId: "abc123",
				instance: undefined,
			}),
		);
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

	/**
	 * A rule can block a delete just as it can block a save. This used to arrive
	 * as "Request failed with status code 403".
	 */
	it("exposes a blocked delete as a structured failure", async () => {
		vi.mocked(deleteRecord).mockRejectedValue(blockedDelete());
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		act(() => {
			result.current.remove().catch(() => {});
		});
		await waitFor(() => expect(result.current.status).toBe("error"));
		const error = result.current.error as GlideWriteError;
		expect(error.kind).toBe("business-rule-abort");
		expect(error.message).toBe(
			"This change was blocked by a rule on the server.",
		);
		expect(error.businessRule).toBe("Block delete");
		expect(error.message).not.toContain("403");
	});

	it("normalizes a rejection that never reached core's helpers", async () => {
		vi.mocked(deleteRecord).mockRejectedValue("boom");
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		act(() => {
			result.current.remove().catch(() => {});
		});
		await waitFor(() => expect(result.current.error).not.toBeNull());
		// Unrecognized, so its own message survives — see errors.ts.
		expect((result.current.error as GlideWriteError).kind).toBe("unknown");
	});

	it("re-throws so the caller can handle it", async () => {
		const failure = blockedDelete();
		vi.mocked(deleteRecord).mockRejectedValue(failure);
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		let caught: unknown;
		await act(async () => {
			try {
				await result.current.remove();
			} catch (e) {
				caught = e;
			}
		});
		expect(caught).toBe(failure);
	});

	it("clears a prior error on a successful delete", async () => {
		vi.mocked(deleteRecord).mockRejectedValueOnce(blockedDelete());
		const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
		act(() => {
			result.current.remove().catch(() => {});
		});
		await waitFor(() => expect(result.current.error).not.toBeNull());
		await act(async () => {
			await result.current.remove();
		});
		expect(result.current.error).toBeNull();
		expect(result.current.status).toBe("idle");
	});

	describe("server messages", () => {
		it("resolves with what a rule said while allowing the delete", async () => {
			// The record is gone, so this response is the only place they exist.
			vi.mocked(deleteRecord).mockResolvedValue({
				session: {
					notifications: [
						{ type: "info", text: "Linked tasks were reassigned." },
					],
				},
			} as never);
			const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
			let messages:
				| Awaited<ReturnType<typeof result.current.remove>>
				| undefined;
			await act(async () => {
				messages = await result.current.remove();
			});
			expect(messages).toEqual([
				{ level: "neutral", message: "Linked tasks were reassigned." },
			]);
		});

		it("resolves with an empty list when the server sent none", async () => {
			const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
			let messages:
				| Awaited<ReturnType<typeof result.current.remove>>
				| undefined;
			await act(async () => {
				messages = await result.current.remove();
			});
			expect(messages).toEqual([]);
		});

		it("exposes them on error when a rule refused the delete", async () => {
			vi.mocked(deleteRecord).mockRejectedValue(
				blockedDelete([
					{ level: "neutral", message: "an approved claim may not be deleted" },
				]),
			);
			const { result } = renderHook(() => useGlideDelete("incident", "abc123"));
			await act(async () => {
				await result.current.remove().catch(() => {});
			});
			expect(result.current.error?.serverMessages).toEqual([
				{ level: "neutral", message: "an approved claim may not be deleted" },
			]);
		});
	});
});
