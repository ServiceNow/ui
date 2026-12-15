import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/ui-sdk", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@servicenow/ui-sdk")>();
	return {
		...actual,
		loadGlideForm: vi.fn(),
	};
});

import { loadGlideForm } from "@servicenow/ui-sdk";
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

	describe("loading", () => {
		it("is true from the first render until the load settles", async () => {
			const { result } = renderHook(() => useGlideForm("incident", "abc123"));
			expect(result.current.loading).toBe(true);
			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(result.current.form).toEqual(mockForm);
		});

		it("is true during a refetch, and false once it fails", async () => {
			const { result } = renderHook(() => useGlideForm("incident", "abc123"));
			await waitFor(() => expect(result.current.loading).toBe(false));
			let fail!: (e: Error) => void;
			vi.mocked(loadGlideForm).mockReturnValueOnce(
				new Promise((_, reject) => {
					fail = reject;
				}),
			);
			let done!: Promise<void>;
			act(() => {
				done = result.current.reload();
			});
			expect(result.current.loading).toBe(true);
			await act(async () => {
				fail(new Error("boom"));
				await done;
			});
			expect(result.current.loading).toBe(false);
			expect(result.current.error).toBe("boom");
		});

		it.each([
			["loaded", () => Promise.resolve(mockForm)],
			["failed", () => Promise.reject(new Error("boom"))],
		])("reports loading with no form or error on the first render for a new sysId after the old one %s", async (_, loadOld) => {
			vi.mocked(loadGlideForm).mockImplementationOnce(loadOld);
			const renders: {
				sysId: string;
				form: unknown;
				loading: boolean;
				error: string | null;
			}[] = [];
			const { result, rerender } = renderHook(
				({ sysId }) => {
					const state = useGlideForm("incident", sysId);
					renders.push({
						sysId,
						form: state.form,
						loading: state.loading,
						error: state.error,
					});
					return state;
				},
				{ initialProps: { sysId: "old" } },
			);
			await waitFor(() => expect(result.current.loading).toBe(false));
			rerender({ sysId: "new" });
			await waitFor(() => expect(result.current.form).toEqual(mockForm));
			expect(renders.find((r) => r.sysId === "new")).toEqual({
				sysId: "new",
				form: null,
				loading: true,
				error: null,
			});
		});
	});

	describe("stale responses", () => {
		it("ignores a slow load for a sysId that has since changed", async () => {
			let resolveOld!: (f: typeof mockForm) => void;
			vi.mocked(loadGlideForm)
				.mockReturnValueOnce(
					new Promise((res) => {
						resolveOld = res;
					}),
				)
				.mockResolvedValueOnce({
					...mockForm,
					meta: { ...mockForm.meta, sysId: "new" },
				});
			const { result, rerender } = renderHook(
				({ sysId }) => useGlideForm("incident", sysId),
				{ initialProps: { sysId: "old" } },
			);
			rerender({ sysId: "new" });
			await waitFor(() => expect(result.current.form?.meta.sysId).toBe("new"));
			await act(async () => {
				resolveOld({ ...mockForm, meta: { ...mockForm.meta, sysId: "old" } });
			});
			expect(result.current.form?.meta.sysId).toBe("new");
		});

		it("ignores a reload captured before the sysId changed", async () => {
			const formFor = (sysId: string) => ({
				...mockForm,
				meta: { ...mockForm.meta, sysId },
			});
			vi.mocked(loadGlideForm).mockImplementation(async ({ sysId }) =>
				formFor(sysId as string),
			);
			const { result, rerender } = renderHook(
				({ sysId }) => useGlideForm("incident", sysId),
				{ initialProps: { sysId: "old" } },
			);
			await waitFor(() => expect(result.current.form?.meta.sysId).toBe("old"));
			const reloadOfOld = result.current.reload;
			rerender({ sysId: "new" });
			await waitFor(() => expect(result.current.form?.meta.sysId).toBe("new"));
			await act(async () => {
				await reloadOfOld();
			});
			expect(result.current.form?.meta.sysId).toBe("new");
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
					expect.objectContaining({
						table: "sys_user",
						sysId: "user123",
						instance: undefined,
					}),
				),
			);
		});

		it("passes an omitted sysId through, for the SDK to load the create form", async () => {
			renderHook(() => useGlideForm("incident"));
			await waitFor(() =>
				expect(vi.mocked(loadGlideForm)).toHaveBeenCalledWith(
					expect.objectContaining({ table: "incident", sysId: undefined }),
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

	describe("reload with no sysId", () => {
		it("passes the omitted sysId through again", async () => {
			const { result } = renderHook(() => useGlideForm("incident"));
			await waitFor(() => expect(result.current.form).not.toBeNull());

			await act(async () => {
				await result.current.reload();
			});

			expect(vi.mocked(loadGlideForm)).toHaveBeenLastCalledWith(
				expect.objectContaining({ table: "incident", sysId: undefined }),
			);
		});
	});
});
