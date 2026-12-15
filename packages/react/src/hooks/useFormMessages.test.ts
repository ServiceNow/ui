import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { type PublishedMessage, useFormMessages } from "./useFormMessages";

function texts(messages: readonly PublishedMessage[]): string[] {
	return messages.map((m) => m.text);
}
describe("useFormMessages", () => {
	it("routes published messages to the placement that offers them", () => {
		const { result } = renderHook(() => useFormMessages());
		act(() => {
			result.current.register("toast");
			result.current.add("session", [{ text: "queued" }]);
		});
		expect(texts(result.current.messagesFor("toast"))).toEqual(["queued"]);
		expect(result.current.messagesFor("top")).toEqual([]);
	});

	it("returns a stable empty array for a placement with nothing in it", () => {
		const { result } = renderHook(() => useFormMessages());
		expect(result.current.messagesFor("top")).toBe(
			result.current.messagesFor("bottom"),
		);
	});

	it("keeps set/add/remove/dismiss stable across renders", () => {
		const { result, rerender } = renderHook(() =>
			useFormMessages({ session: { stripMarkup: true } }),
		);
		const first = result.current;
		rerender();
		expect(result.current.set).toBe(first.set);
		expect(result.current.add).toBe(first.add);
		expect(result.current.remove).toBe(first.remove);
		expect(result.current.dismiss).toBe(first.dismiss);
	});

	it("drops only the messages remove's match accepts", () => {
		const { result } = renderHook(() => useFormMessages());
		act(() => {
			result.current.register("actionbar");
			result.current.add("action", [
				{ text: "summary", operation: "validate" },
				{ text: "blocked", operation: "save" },
			]);
		});
		act(() => {
			result.current.remove("action", (m) => m.operation === "validate");
		});
		expect(texts(result.current.messagesFor("actionbar"))).toEqual(["blocked"]);
	});

	it("hides a dismissed message", () => {
		const { result } = renderHook(() => useFormMessages());
		act(() => {
			result.current.register("toast");
			result.current.add("session", [{ text: "a" }, { text: "b" }]);
		});
		const [first] = result.current.messagesFor("toast");
		act(() => result.current.dismiss(first.id));
		expect(texts(result.current.messagesFor("toast"))).toEqual(["b"]);
	});

	/** A replaced batch carries new ids, so the old dismissal stops matching. */
	it("brings a dismissed message back when its batch is replaced", () => {
		const { result } = renderHook(() => useFormMessages());
		act(() => {
			result.current.register("toast");
			result.current.add("session", [{ text: "queued" }]);
		});
		act(() =>
			result.current.dismiss(result.current.messagesFor("toast")[0].id),
		);
		expect(result.current.messagesFor("toast")).toEqual([]);

		act(() => result.current.set("session", [{ text: "queued" }]));
		expect(texts(result.current.messagesFor("toast"))).toEqual(["queued"]);
	});

	it("does not resurrect a dismissal in another bucket", () => {
		const { result } = renderHook(() => useFormMessages());
		act(() => {
			result.current.register("top");
			result.current.register("actionbar");
			result.current.add("load", [{ text: "scope conflict" }]);
		});
		act(() => result.current.dismiss(result.current.messagesFor("top")[0].id));

		act(() => result.current.set("action", [{ text: "blocked" }]));
		expect(result.current.messagesFor("top")).toEqual([]);
		expect(texts(result.current.messagesFor("actionbar"))).toEqual(["blocked"]);
	});

	describe("register", () => {
		it("falls back while a placement is unregistered", () => {
			const { result } = renderHook(() => useFormMessages());
			act(() => {
				result.current.register("bottom");
				result.current.add("action", [{ text: "blocked" }]);
			});
			expect(texts(result.current.messagesFor("bottom"))).toEqual(["blocked"]);
		});

		it("relocates a live message when its placement mounts", () => {
			const { result } = renderHook(() => useFormMessages());
			act(() => {
				result.current.register("bottom");
				result.current.add("action", [{ text: "blocked" }]);
			});
			act(() => {
				result.current.register("actionbar");
			});
			expect(result.current.messagesFor("bottom")).toEqual([]);
			expect(texts(result.current.messagesFor("actionbar"))).toEqual([
				"blocked",
			]);
		});

		// A header that collapses on scroll: the message moves rather than vanishing.
		it("relocates a live message when its placement unmounts", () => {
			const { result } = renderHook(() => useFormMessages());
			let release: () => void = () => {};
			act(() => {
				result.current.register("bottom");
				release = result.current.register("actionbar");
				result.current.add("action", [{ text: "blocked" }]);
			});
			expect(texts(result.current.messagesFor("actionbar"))).toEqual([
				"blocked",
			]);
			act(() => release());
			expect(texts(result.current.messagesFor("bottom"))).toEqual(["blocked"]);
		});

		it("holds a message with nowhere to go, and shows it once a placement appears", () => {
			const { result } = renderHook(() => useFormMessages());
			act(() => result.current.add("action", [{ text: "blocked" }]));
			expect(result.current.messagesFor("actionbar")).toEqual([]);
			act(() => {
				result.current.register("actionbar");
			});
			expect(texts(result.current.messagesFor("actionbar"))).toEqual([
				"blocked",
			]);
		});
	});

	it("re-partitions when a display option changes", () => {
		const { result, rerender } = renderHook(
			({ display }: { display: "actionbar" | "toast" }) =>
				useFormMessages({ action: { display } }),
			{ initialProps: { display: "actionbar" as const } },
		);
		act(() => {
			result.current.register("actionbar");
			result.current.register("toast");
			result.current.add("action", [{ text: "blocked" }]);
		});
		expect(texts(result.current.messagesFor("actionbar"))).toEqual(["blocked"]);

		rerender({ display: "toast" });
		expect(result.current.messagesFor("actionbar")).toEqual([]);
		expect(texts(result.current.messagesFor("toast"))).toEqual(["blocked"]);
	});

	it("re-partitions when showDetail changes", () => {
		const { result, rerender } = renderHook(
			({ showDetail }: { showDetail: boolean }) =>
				useFormMessages({ action: { showDetail } }),
			{ initialProps: { showDetail: false } },
		);
		act(() => {
			result.current.register("actionbar");
			result.current.add("action", [{ text: "blocked", detail: "rule X" }]);
		});
		expect(result.current.messagesFor("actionbar")[0].detail).toBeUndefined();

		rerender({ showDetail: true });
		expect(result.current.messagesFor("actionbar")[0].detail).toBe("rule X");
	});

	// The one failure the fallback chain can't cover, so it must not be silent.
	it("warns once per message with nowhere to render", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const { result, rerender } = renderHook(() => useFormMessages());
		act(() =>
			result.current.add("action", [
				{ text: "Bob's salary is out of band", operation: "save" },
			]),
		);
		expect(warn).toHaveBeenCalledTimes(1);
		// Names the bucket, the operation and the placement it wanted, so the layout
		// bug is findable — but never the text, which may relay server content.
		expect(warn.mock.calls[0][0]).toMatch(
			/"action" message from save asked for the "actionbar" placement/,
		);
		expect(warn.mock.calls[0][0]).not.toMatch(/salary/);

		// Re-rendering must not repeat it for the same message.
		rerender();
		expect(warn).toHaveBeenCalledTimes(1);
		act(() => result.current.add("session", [{ text: "queued" }]));
		expect(warn).toHaveBeenCalledTimes(2);
		warn.mockRestore();
	});

	it("stays quiet once a placement is registered", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const { result } = renderHook(() => useFormMessages());
		act(() => {
			result.current.register("actionbar");
			result.current.add("action", [{ text: "blocked" }]);
		});
		expect(warn).not.toHaveBeenCalled();
		warn.mockRestore();
	});

	// Read through a ref, so a publisher captured earlier still calls the latest.
	it("uses the newest onMessage, not the one from the first render", () => {
		const first = vi.fn();
		const second = vi.fn();
		const { result, rerender } = renderHook(
			({ onMessage }: { onMessage: () => void }) =>
				useFormMessages({ onMessage }),
			{ initialProps: { onMessage: first } },
		);
		const publishEarly = result.current.add;
		rerender({ onMessage: second });
		act(() => publishEarly("session", [{ text: "a" }]));
		expect(first).not.toHaveBeenCalled();
		expect(second).toHaveBeenCalledOnce();
	});
});
