import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { useSearchParamState } from "./useSearchParamState";

function setUrl(search: string) {
	window.history.replaceState(null, "", `/page${search}`);
}

afterEach(() => {
	setUrl("");
});

const parseNumber = (raw: string) => Number(raw);

describe("useSearchParamState", () => {
	it("returns the default when the parameter is absent", () => {
		const { result } = renderHook(() => useSearchParamState("tab", "details"));
		expect(result.current[0]).toBe("details");
	});

	it("reads the parameter from the URL", () => {
		setUrl("?tab=history");
		const { result } = renderHook(() => useSearchParamState("tab", "details"));
		expect(result.current[0]).toBe("history");
	});

	it("writes the value with replaceState and keeps other parameters", () => {
		setUrl("?floor=2");
		const lengthBefore = window.history.length;
		const { result } = renderHook(() => useSearchParamState("tab", "details"));

		act(() => result.current[1]("history"));

		expect(result.current[0]).toBe("history");
		expect(window.location.search).toBe("?floor=2&tab=history");
		expect(window.history.length).toBe(lengthBefore);
	});

	it("removes the parameter when the value equals the default", () => {
		setUrl("?tab=history");
		const { result } = renderHook(() => useSearchParamState("tab", "details"));

		act(() => result.current[1]("details"));

		expect(window.location.search).toBe("");
		expect(result.current[0]).toBe("details");
	});

	it("parses and serializes typed values", () => {
		setUrl("?page=3");
		const { result } = renderHook(() =>
			useSearchParamState("page", 1, { parse: parseNumber }),
		);
		expect(result.current[0]).toBe(3);

		act(() => result.current[1]((page) => page + 1));

		expect(result.current[0]).toBe(4);
		expect(window.location.search).toBe("?page=4");
	});

	it("applies consecutive updater calls in order", () => {
		const { result } = renderHook(() =>
			useSearchParamState("page", 1, { parse: parseNumber }),
		);

		act(() => {
			result.current[1]((page) => page + 1);
			result.current[1]((page) => page + 1);
		});

		expect(result.current[0]).toBe(3);
	});

	it("adds a history entry with history: push", () => {
		const lengthBefore = window.history.length;
		const { result } = renderHook(() =>
			useSearchParamState("tab", "details", { history: "push" }),
		);

		act(() => result.current[1]("history"));

		expect(window.history.length).toBe(lengthBefore + 1);
	});

	it("updates every hook that reads the same key", () => {
		const first = renderHook(() => useSearchParamState("tab", "details"));
		const second = renderHook(() => useSearchParamState("tab", "details"));

		act(() => first.result.current[1]("history"));

		expect(second.result.current[0]).toBe("history");
	});

	it("re-reads the URL when another bundle of the hook writes it", () => {
		const { result } = renderHook(() => useSearchParamState("tab", "details"));

		act(() => {
			setUrl("?tab=related");
			window.dispatchEvent(new Event("ds-searchparamchange"));
		});

		expect(result.current[0]).toBe("related");
	});

	it("re-reads the URL on popstate", () => {
		const { result } = renderHook(() => useSearchParamState("tab", "details"));

		act(() => {
			setUrl("?tab=related");
			window.dispatchEvent(new PopStateEvent("popstate"));
		});

		expect(result.current[0]).toBe("related");
	});

	it("writes nothing when the parameter does not change", () => {
		setUrl("?q=a%20b");
		const lengthBefore = window.history.length;
		const { result } = renderHook(() =>
			useSearchParamState("tab", "details", { history: "push" }),
		);

		act(() => result.current[1]("details"));

		expect(window.history.length).toBe(lengthBefore);
		expect(window.location.search).toBe("?q=a%20b");
	});

	it("requires parse for a value that is not any string", () => {
		renderHook(() => {
			// @ts-expect-error a number needs parse
			useSearchParamState("page", 1);
			// @ts-expect-error a string union needs parse
			useSearchParamState<"list" | "map">("view", "list");
		});
	});

	it("renders the default on the server", () => {
		setUrl("?tab=history");
		function Tab() {
			const [tab] = useSearchParamState("tab", "details");
			return createElement("span", null, tab);
		}

		expect(renderToString(createElement(Tab))).toBe("<span>details</span>");
	});
});
