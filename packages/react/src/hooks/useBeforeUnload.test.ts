import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBeforeUnload } from "./useBeforeUnload";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("useBeforeUnload", () => {
	it("registers a beforeunload listener when active", () => {
		const addSpy = vi.spyOn(window, "addEventListener");
		renderHook(() => useBeforeUnload(true));
		expect(addSpy).toHaveBeenCalledWith("beforeunload", expect.any(Function));
	});

	it("does not register a listener when inactive", () => {
		const addSpy = vi.spyOn(window, "addEventListener");
		renderHook(() => useBeforeUnload(false));
		expect(addSpy).not.toHaveBeenCalledWith(
			"beforeunload",
			expect.any(Function),
		);
	});

	it("removes the listener on unmount", () => {
		const removeSpy = vi.spyOn(window, "removeEventListener");
		const { unmount } = renderHook(() => useBeforeUnload(true));
		unmount();
		expect(removeSpy).toHaveBeenCalledWith(
			"beforeunload",
			expect.any(Function),
		);
	});

	it("removes and re-adds the listener when active flips false then true", () => {
		const removeSpy = vi.spyOn(window, "removeEventListener");
		const addSpy = vi.spyOn(window, "addEventListener");
		const { rerender } = renderHook(({ active }) => useBeforeUnload(active), {
			initialProps: { active: true },
		});
		rerender({ active: false });
		expect(removeSpy).toHaveBeenCalledWith(
			"beforeunload",
			expect.any(Function),
		);
		addSpy.mockClear();
		rerender({ active: true });
		expect(addSpy).toHaveBeenCalledWith("beforeunload", expect.any(Function));
	});

	it("calls preventDefault when the event fires, cancelling it", () => {
		renderHook(() => useBeforeUnload(true));
		const event = new Event("beforeunload", {
			cancelable: true,
		}) as BeforeUnloadEvent;
		const preventDefault = vi.spyOn(event, "preventDefault");
		window.dispatchEvent(event);
		expect(preventDefault).toHaveBeenCalled();
		expect(event.defaultPrevented).toBe(true);
	});
});
