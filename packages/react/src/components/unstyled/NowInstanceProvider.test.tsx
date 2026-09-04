import { render, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@servicenow/core-components", async (importOriginal) => {
	const actual =
		await importOriginal<typeof import("@servicenow/core-components")>();
	return { ...actual, loadGlideList: vi.fn() };
});

import type { InstanceOptions } from "@servicenow/core-components";
import { loadGlideList } from "@servicenow/core-components";
import { useGlideList } from "../../hooks/useGlideList";
import { NowInstanceProvider, useInstanceOptions } from "./NowInstanceProvider";

const EMPTY_LIST = { records: [], columns: [], tableLabel: "Incident" };

const INSTANCE_A = "https://instance-a.service-now.com";
const INSTANCE_B = "https://instance-b.service-now.com";

beforeEach(() => {
	vi.mocked(loadGlideList).mockResolvedValue(EMPTY_LIST);
});

afterEach(() => {
	vi.clearAllMocks();
});

/** The `instance` option of the nth `loadGlideList` call. */
function instanceArg(call: number): InstanceOptions | undefined {
	return vi.mocked(loadGlideList).mock.calls[call]?.[1]?.instance;
}

describe("useInstanceOptions", () => {
	it("is undefined outside any provider, so core uses its module config", () => {
		const { result } = renderHook(() => useInstanceOptions());
		expect(result.current).toBeUndefined();
	});

	it("exposes the nearest provider's instance", () => {
		const { result } = renderHook(() => useInstanceOptions(), {
			wrapper: ({ children }) => (
				<NowInstanceProvider instance={{ baseUrl: INSTANCE_A }}>
					{children}
				</NowInstanceProvider>
			),
		});
		expect(result.current?.baseUrl).toBe(INSTANCE_A);
	});

	it("reads the nearest provider when they nest", () => {
		const { result } = renderHook(() => useInstanceOptions(), {
			wrapper: ({ children }) => (
				<NowInstanceProvider instance={{ baseUrl: INSTANCE_A }}>
					<NowInstanceProvider instance={{ baseUrl: INSTANCE_B }}>
						{children}
					</NowInstanceProvider>
				</NowInstanceProvider>
			),
		});
		expect(result.current?.baseUrl).toBe(INSTANCE_B);
	});
});

describe("scoping requests to an instance", () => {
	it("passes the provider's instance to the loader", async () => {
		renderHook(() => useGlideList("incident"), {
			wrapper: ({ children }) => (
				<NowInstanceProvider instance={{ baseUrl: INSTANCE_B }}>
					{children}
				</NowInstanceProvider>
			),
		});
		await waitFor(() => expect(loadGlideList).toHaveBeenCalled());
		expect(instanceArg(0)?.baseUrl).toBe(INSTANCE_B);
	});

	it("passes nothing when there is no provider", async () => {
		renderHook(() => useGlideList("incident"));
		await waitFor(() => expect(loadGlideList).toHaveBeenCalled());
		expect(instanceArg(0)).toBeUndefined();
	});

	it("gives two subtrees on one page their own instance", async () => {
		function List({ instance }: { instance: InstanceOptions }) {
			return (
				<NowInstanceProvider instance={instance}>
					<ListReader />
				</NowInstanceProvider>
			);
		}
		function ListReader() {
			useGlideList("incident");
			return null;
		}
		render(
			<>
				<List instance={{ baseUrl: INSTANCE_A }} />
				<List instance={{ baseUrl: INSTANCE_B }} />
			</>,
		);
		await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(2));
		const targets = [instanceArg(0)?.baseUrl, instanceArg(1)?.baseUrl].sort();
		expect(targets).toEqual([INSTANCE_A, INSTANCE_B]);
	});
});

describe("options replace rather than merge", () => {
	it("does not inherit an outer provider's auth for a different instance", () => {
		const outerAuth = vi.fn(() => ({ Authorization: "Bearer for-a" }));
		const { result } = renderHook(() => useInstanceOptions(), {
			wrapper: ({ children }) => (
				<NowInstanceProvider
					instance={{ baseUrl: INSTANCE_A, getAuthHeaders: outerAuth }}
				>
					<NowInstanceProvider instance={{ baseUrl: INSTANCE_B }}>
						{children}
					</NowInstanceProvider>
				</NowInstanceProvider>
			),
		});
		expect(result.current?.baseUrl).toBe(INSTANCE_B);
		expect(result.current?.getAuthHeaders).toBeUndefined();
	});
});

describe("stability", () => {
	it("survives a re-render with a fresh object and fresh closures", async () => {
		function Harness({ token }: { token: string }) {
			useGlideList("incident");
			return (
				<span>
					{
						// Re-rendered with a new options object each time; only the
						// token inside it differs.
						token
					}
				</span>
			);
		}
		function App({ token }: { token: string }) {
			return (
				<NowInstanceProvider
					instance={{
						baseUrl: INSTANCE_A,
						getAuthHeaders: () => ({ Authorization: `Bearer ${token}` }),
					}}
				>
					<Harness token={token} />
				</NowInstanceProvider>
			);
		}
		const { rerender } = render(<App token="t1" />);
		await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(1));

		rerender(<App token="t2" />);
		rerender(<App token="t3" />);
		// A new options object per render must not look like a new instance.
		expect(loadGlideList).toHaveBeenCalledTimes(1);

		// The auth hook still reaches the newest closure, not the first render's.
		const headers = await instanceArg(0)?.getAuthHeaders?.({
			path: "/api/now/graphql",
			url: `${INSTANCE_A}/api/now/graphql`,
			method: "POST",
		});
		expect(headers).toEqual({ Authorization: "Bearer t3" });
	});

	it("refetches when the instance actually changes", async () => {
		const { rerender } = render(
			<NowInstanceProvider instance={{ baseUrl: INSTANCE_A }}>
				<Reader />
			</NowInstanceProvider>,
		);
		await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(1));

		rerender(
			<NowInstanceProvider instance={{ baseUrl: INSTANCE_B }}>
				<Reader />
			</NowInstanceProvider>,
		);
		await waitFor(() => expect(loadGlideList).toHaveBeenCalledTimes(2));
		expect(instanceArg(1)?.baseUrl).toBe(INSTANCE_B);
	});
});

function Reader() {
	useGlideList("incident");
	return null;
}
