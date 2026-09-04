import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return {
		...actual,
		loadGlideForm: vi.fn(),
	};
});

import { loadGlideForm } from "@servicenow/core-components";
import { useGlideForm } from "./useGlideForm";

const mockForm = {
	schema: {
		type: "object" as const,
		properties: { name: { type: "string" as const } },
	},
	ui: {},
	data: { name: "Alice" },
	displayValues: {},
	meta: {
		sysId: "abc123",
		modCount: 0,
		baseTable: "incident",
		canRead: true,
		isValid: true,
		lastErrorMessage: "",
		encodedRecord: "",
	},
	formMessages: [],
	fieldMessages: [],
	dataLookupFields: [],
	actions: null,
};

beforeEach(() => {
	vi.mocked(loadGlideForm).mockResolvedValue(mockForm);
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useGlideForm", () => {
	describe("initial state", () => {
		it("starts with form = null and error = null", () => {
			vi.mocked(loadGlideForm).mockReturnValue(new Promise(() => {}));
			const { result } = renderHook(() => useGlideForm("incident", "abc123"));
			expect(result.current.form).toBeNull();
			expect(result.current.error).toBeNull();
		});
	});

	describe("successful load", () => {
		it("sets form once loadGlideForm resolves", async () => {
			const { result } = renderHook(() => useGlideForm("incident", "abc123"));
			await waitFor(() => expect(result.current.form).not.toBeNull());
			expect(result.current.form).toEqual(mockForm);
			expect(result.current.error).toBeNull();
		});

		it("calls loadGlideForm with the correct table and sysId", async () => {
			renderHook(() => useGlideForm("sys_user", "user123"));
			await waitFor(() =>
				expect(vi.mocked(loadGlideForm)).toHaveBeenCalledWith(
					"sys_user",
					"user123",
					expect.objectContaining({ instance: undefined }),
				),
			);
		});

		it("passes null sysId as undefined to loadGlideForm", async () => {
			renderHook(() => useGlideForm("incident", null));
			await waitFor(() =>
				expect(vi.mocked(loadGlideForm)).toHaveBeenCalledWith(
					"incident",
					undefined,
					expect.objectContaining({ instance: undefined }),
				),
			);
		});
	});

	describe("error handling", () => {
		it("sets error when loadGlideForm rejects", async () => {
			vi.mocked(loadGlideForm).mockRejectedValue(new Error("Server error"));
			const { result } = renderHook(() => useGlideForm("incident", "abc"));
			await waitFor(() => expect(result.current.error).toBe("Server error"));
			expect(result.current.form).toBeNull();
		});

		it("coerces non-Error rejection to a string", async () => {
			vi.mocked(loadGlideForm).mockRejectedValue("raw string error");
			const { result } = renderHook(() => useGlideForm("incident", "abc"));
			await waitFor(() =>
				expect(result.current.error).toBe("raw string error"),
			);
		});
	});

	describe("reload", () => {
		it("re-fetches and replaces the form", async () => {
			const { result } = renderHook(() => useGlideForm("incident", "abc123"));
			await waitFor(() => expect(result.current.form).not.toBeNull());

			const updatedForm = { ...mockForm, data: { name: "Bob" } };
			vi.mocked(loadGlideForm).mockResolvedValue(updatedForm);

			await act(async () => {
				await result.current.reload();
			});

			expect(result.current.form).toEqual(updatedForm);
			expect(result.current.error).toBeNull();
		});

		it("sets error when reload fails", async () => {
			const { result } = renderHook(() => useGlideForm("incident", "abc123"));
			await waitFor(() => expect(result.current.form).not.toBeNull());

			vi.mocked(loadGlideForm).mockRejectedValue(new Error("Reload failed"));

			await act(async () => {
				await result.current.reload();
			});

			expect(result.current.error).toBe("Reload failed");
		});

		it("coerces non-Error reload failures to strings", async () => {
			const { result } = renderHook(() => useGlideForm("incident", "abc123"));
			await waitFor(() => expect(result.current.form).not.toBeNull());

			vi.mocked(loadGlideForm).mockRejectedValue("plain string");

			await act(async () => {
				await result.current.reload();
			});

			expect(result.current.error).toBe("plain string");
		});
	});

	describe("options stability", () => {
		it("does not re-fetch when options values are the same (reference changes)", async () => {
			const { rerender } = renderHook(
				({ view }) => useGlideForm("incident", "abc123", { view }),
				{ initialProps: { view: "default" } },
			);
			await waitFor(() =>
				expect(vi.mocked(loadGlideForm)).toHaveBeenCalledOnce(),
			);
			// Re-render with a new object reference but same value
			rerender({ view: "default" });
			// Still only one call
			expect(vi.mocked(loadGlideForm)).toHaveBeenCalledOnce();
		});

		it("re-fetches when the table changes", async () => {
			const { rerender } = renderHook(
				({ table }) => useGlideForm(table, "abc123"),
				{ initialProps: { table: "incident" } },
			);
			await waitFor(() =>
				expect(vi.mocked(loadGlideForm)).toHaveBeenCalledOnce(),
			);
			rerender({ table: "sys_user" });
			await waitFor(() =>
				expect(vi.mocked(loadGlideForm)).toHaveBeenCalledTimes(2),
			);
		});
	});

	describe("cancellation", () => {
		it("ignores a resolved fetch after the component unmounts", async () => {
			let resolve!: (v: typeof mockForm) => void;
			vi.mocked(loadGlideForm).mockReturnValue(
				new Promise((res) => {
					resolve = res;
				}),
			);

			const { result, unmount } = renderHook(() =>
				useGlideForm("incident", "abc123"),
			);
			unmount();
			await act(async () => {
				resolve(mockForm);
			});
			// form should remain null because the update was cancelled
			expect(result.current.form).toBeNull();
		});

		it("ignores a rejected fetch after the component unmounts", async () => {
			let reject!: (e: Error) => void;
			vi.mocked(loadGlideForm).mockReturnValue(
				new Promise((_, rej) => {
					reject = rej;
				}),
			);

			const { result, unmount } = renderHook(() =>
				useGlideForm("incident", "abc123"),
			);
			unmount();
			await act(async () => {
				reject(new Error("late error"));
			});
			// error should remain null because the update was cancelled
			expect(result.current.error).toBeNull();
		});
	});

	describe("reload with null sysId", () => {
		it("passes undefined when reload is called and sysId is null", async () => {
			const { result } = renderHook(() => useGlideForm("incident", null));
			await waitFor(() => expect(result.current.form).not.toBeNull());

			await act(async () => {
				await result.current.reload();
			});

			expect(vi.mocked(loadGlideForm)).toHaveBeenLastCalledWith(
				"incident",
				undefined,
				expect.objectContaining({ instance: undefined }),
			);
		});
	});
});
