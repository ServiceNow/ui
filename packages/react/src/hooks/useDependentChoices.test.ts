import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return {
		...actual,
		fetchChoiceData: vi.fn(),
	};
});

import { fetchChoiceData } from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import { useDependentChoices } from "./useDependentChoices";

// A dependent choice schema: subcategory's options depend on `category`.
const dependentSchema = {
	type: "string",
	oneOf: [
		{ const: "hardware", title: "Hardware" },
		{ const: "software", title: "Software" },
	],
	"x-snc-dependent": { field: "category" },
} as unknown as JSONSchema7;

// A plain (non-dependent) choice schema.
const plainSchema = {
	type: "string",
	oneOf: [{ const: "1", title: "One" }],
} as unknown as JSONSchema7;

const newChoices = [
	{ value: "email", label: "Email" },
	{ value: "phone", label: "Phone" },
];

beforeEach(() => {
	vi.mocked(fetchChoiceData).mockResolvedValue(newChoices);
});

afterEach(() => {
	vi.clearAllMocks();
});

describe("useDependentChoices", () => {
	const baseOpts = {
		schema: dependentSchema,
		field: "subcategory",
		value: "",
		table: "incident",
		sysId: "rec1",
	};

	describe("inert cases", () => {
		it("returns the schema options and never fetches for a plain field", async () => {
			const { result } = renderHook(() =>
				useDependentChoices({ ...baseOpts, schema: plainSchema }),
			);
			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(result.current.options).toEqual([{ value: "1", label: "One" }]);
			expect(vi.mocked(fetchChoiceData)).not.toHaveBeenCalled();
		});

		it("never fetches when table is absent (schema mode)", async () => {
			const { result, rerender } = renderHook(
				(props) => useDependentChoices(props),
				{ initialProps: { ...baseOpts, table: undefined, formData: {} } },
			);
			rerender({
				...baseOpts,
				table: undefined,
				formData: { category: "inquiry" },
			});
			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(vi.mocked(fetchChoiceData)).not.toHaveBeenCalled();
		});
	});

	describe("initial mount", () => {
		it("uses the schema's static options and does not fetch", async () => {
			const { result } = renderHook(() =>
				useDependentChoices({
					...baseOpts,
					formData: { category: "hardware" },
				}),
			);
			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(result.current.options).toEqual([
				{ value: "hardware", label: "Hardware" },
				{ value: "software", label: "Software" },
			]);
			expect(vi.mocked(fetchChoiceData)).not.toHaveBeenCalled();
		});
	});

	describe("sysId change with unchanged controlling value", () => {
		it("skips re-fetch when controlling value is unchanged after sysId changes", async () => {
			const { rerender } = renderHook((props) => useDependentChoices(props), {
				initialProps: { ...baseOpts, formData: { category: "hardware" } },
			});

			// First: change controlling value → triggers fetch (covers line 96 FALSE branch)
			rerender({ ...baseOpts, formData: { category: "software" } });
			await waitFor(() =>
				expect(vi.mocked(fetchChoiceData)).toHaveBeenCalledOnce(),
			);

			// Second: change sysId but keep controlling value the same →
			// effect re-runs but line 96 early-returns (covers line 96 TRUE branch)
			rerender({
				...baseOpts,
				sysId: "rec2",
				formData: { category: "software" },
			});
			await act(async () => {});

			expect(vi.mocked(fetchChoiceData)).toHaveBeenCalledOnce();
		});
	});

	describe("controlling field change", () => {
		it("re-fetches the choice list scoped to the new controlling value", async () => {
			const { result, rerender } = renderHook(
				(props) => useDependentChoices(props),
				{ initialProps: { ...baseOpts, formData: { category: "hardware" } } },
			);

			rerender({ ...baseOpts, formData: { category: "software" } });

			await waitFor(() => expect(result.current.options).toEqual(newChoices));
			expect(vi.mocked(fetchChoiceData)).toHaveBeenCalledWith(
				expect.objectContaining({
					table: "incident",
					field: "subcategory",
					sysId: "rec1",
					serializedChanges: JSON.stringify({ category: "software" }),
					instance: undefined,
				}),
			);
		});

		it("does not fetch when the controlling value is unchanged", async () => {
			const { result, rerender } = renderHook(
				(props) => useDependentChoices(props),
				{
					initialProps: {
						...baseOpts,
						formData: { category: "hardware" } as Record<string, unknown>,
					},
				},
			);
			// Re-render with the same controlling value (unrelated field changed).
			rerender({
				...baseOpts,
				formData: { category: "hardware", other: "x" },
			});
			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(vi.mocked(fetchChoiceData)).not.toHaveBeenCalled();
		});
	});

	describe("clear-if-invalid", () => {
		it("clears the value when it is not in the refreshed list", async () => {
			const onClear = vi.fn();
			const { rerender } = renderHook((props) => useDependentChoices(props), {
				initialProps: {
					...baseOpts,
					value: "hardware",
					formData: { category: "hardware" },
					onClear,
				},
			});

			rerender({
				...baseOpts,
				value: "hardware",
				formData: { category: "software" },
				onClear,
			});

			await waitFor(() => expect(onClear).toHaveBeenCalledOnce());
		});

		it("keeps the value when it is still valid in the refreshed list", async () => {
			const onClear = vi.fn();
			const { rerender } = renderHook((props) => useDependentChoices(props), {
				initialProps: {
					...baseOpts,
					value: "email",
					formData: { category: "hardware" },
					onClear,
				},
			});

			rerender({
				...baseOpts,
				value: "email",
				formData: { category: "software" },
				onClear,
			});

			await waitFor(() =>
				expect(vi.mocked(fetchChoiceData)).toHaveBeenCalled(),
			);
			expect(onClear).not.toHaveBeenCalled();
		});
	});

	describe("stale request handling", () => {
		it("ignores a success response from a superseded request", async () => {
			let resolveFirst!: (v: typeof newChoices) => void;
			let resolveSecond!: (v: typeof newChoices) => void;
			const laterChoices = [{ value: "web", label: "Web" }];

			vi.mocked(fetchChoiceData)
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

			const { result, rerender } = renderHook(
				(props) => useDependentChoices(props),
				{ initialProps: { ...baseOpts, formData: { category: "hardware" } } },
			);

			// First controlling change → starts request 1 (id=1)
			rerender({ ...baseOpts, formData: { category: "software" } });
			await act(async () => {});
			// Second controlling change before first resolves → starts request 2 (id=2)
			rerender({ ...baseOpts, formData: { category: "inquiry" } });
			await act(async () => {});

			// Resolve newer request first, then stale request
			await act(async () => {
				resolveSecond(laterChoices);
			});
			await act(async () => {
				resolveFirst(newChoices);
			});

			// Should have laterChoices (from the newer request; stale update ignored)
			expect(result.current.options).toEqual(laterChoices);
		});

		it("ignores an error from a superseded request", async () => {
			let rejectFirst!: (e: Error) => void;
			let resolveSecond!: (v: typeof newChoices) => void;
			const laterChoices = [{ value: "web", label: "Web" }];

			vi.mocked(fetchChoiceData)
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

			const { result, rerender } = renderHook(
				(props) => useDependentChoices(props),
				{ initialProps: { ...baseOpts, formData: { category: "hardware" } } },
			);

			rerender({ ...baseOpts, formData: { category: "software" } });
			await act(async () => {});
			rerender({ ...baseOpts, formData: { category: "inquiry" } });
			await act(async () => {});

			await act(async () => {
				resolveSecond(laterChoices);
			});
			await act(async () => {
				rejectFirst(new Error("stale error"));
			});

			// Error from stale request should be ignored; options remain from newer request
			expect(result.current.options).toEqual(laterChoices);
		});
	});

	describe("error handling", () => {
		it("falls back to the schema options when the fetch fails", async () => {
			vi.mocked(fetchChoiceData).mockRejectedValue(new Error("boom"));
			const { result, rerender } = renderHook(
				(props) => useDependentChoices(props),
				{ initialProps: { ...baseOpts, formData: { category: "hardware" } } },
			);

			rerender({ ...baseOpts, formData: { category: "software" } });

			await waitFor(() => expect(result.current.loading).toBe(false));
			expect(result.current.options).toEqual([
				{ value: "hardware", label: "Hardware" },
				{ value: "software", label: "Software" },
			]);
		});
	});
});
