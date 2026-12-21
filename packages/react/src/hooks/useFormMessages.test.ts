import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
	EMPTY_STATE,
	FALLBACK,
	type FormMessageOptions,
	type MessagePlacement,
	type PublishedMessage,
	partition,
	publish,
	removeFrom,
	resolvePlacement,
	unclaimedMessages,
	useFormMessages,
	wantedPlacement,
} from "./useFormMessages";

/** Every placement mounted — the normal case inside <NowForm>. */
const ALL: ReadonlySet<MessagePlacement> = new Set([
	"top",
	"bottom",
	"actionbar",
	"toast",
]);

function placements(
	...names: MessagePlacement[]
): ReadonlySet<MessagePlacement> {
	return new Set(names);
}

function texts(messages: readonly PublishedMessage[]): string[] {
	return messages.map((m) => m.text);
}

describe("publish", () => {
	it("stamps an id and defaults the level to neutral", () => {
		const state = publish(EMPTY_STATE, "session", [{ text: "queued" }]);
		expect(state.messages).toEqual([
			{ id: 1, bucket: "session", level: "neutral", text: "queued" },
		]);
	});

	it("gives every message its own id, never reused", () => {
		let state = publish(EMPTY_STATE, "action", [{ text: "a" }, { text: "b" }]);
		state = publish(state, "action", [{ text: "c" }], {}, "set");
		// 'set' dropped a and b, but c still gets a fresh id rather than 1.
		expect(state.messages).toHaveLength(1);
		expect(state.messages[0]).toMatchObject({ id: 3, text: "c" });
	});

	it("'add' appends to the bucket's current batch", () => {
		let state = publish(EMPTY_STATE, "action", [{ text: "first" }]);
		state = publish(state, "action", [{ text: "second" }], {}, "add");
		expect(texts(state.messages)).toEqual(["first", "second"]);
	});

	it("'set' drops only its own bucket", () => {
		let state = publish(EMPTY_STATE, "load", [{ text: "scope conflict" }]);
		state = publish(state, "action", [{ text: "blocked" }], {}, "add");
		state = publish(state, "action", [{ text: "blocked again" }], {}, "set");
		expect(texts(state.messages)).toEqual(["scope conflict", "blocked again"]);
	});

	it("'set' with an empty list clears the bucket", () => {
		let state = publish(EMPTY_STATE, "action", [{ text: "stale" }]);
		state = publish(state, "action", [], {}, "set");
		expect(state.messages).toEqual([]);
	});

	// Returning the same object lets React bail out of the re-render.
	it("keeps the same state object when nothing changed", () => {
		const state = publish(EMPTY_STATE, "action", [{ text: "x" }]);
		expect(publish(state, "session", [], {}, "add")).toBe(state);
		expect(publish(state, "session", [], {}, "set")).toBe(state);
	});

	describe("stripMarkup", () => {
		it("strips session text by default", () => {
			const state = publish(EMPTY_STATE, "session", [
				{ text: "<b>claim</b> queued" },
			]);
			expect(state.messages[0].text).toBe("claim queued");
		});

		// Same default as `toFormMessages` in core (see load.test.ts).
		it("strips load text by default", () => {
			const state = publish(EMPTY_STATE, "load", [
				{ text: "<b>scope conflict</b>" },
			]);
			expect(state.messages[0].text).toBe("scope conflict");
		});

		it("leaves other buckets alone by default", () => {
			const state = publish(EMPTY_STATE, "action", [{ text: "<b>a</b>" }]);
			expect(state.messages[0].text).toBe("<b>a</b>");
		});

		it("honours the option either way", () => {
			const off = publish(EMPTY_STATE, "session", [{ text: "<b>a</b>" }], {
				session: { stripMarkup: false },
			});
			expect(off.messages[0].text).toBe("<b>a</b>");
			const on = publish(EMPTY_STATE, "action", [{ text: "<b>a</b>" }], {
				action: { stripMarkup: true },
			});
			expect(on.messages[0].text).toBe("a");
		});

		it("strips the detail alongside the text", () => {
			const state = publish(
				EMPTY_STATE,
				"action",
				[{ text: "blocked", detail: "<i>rule X</i>" }],
				{ action: { stripMarkup: true } },
			);
			expect(state.messages[0].detail).toBe("rule X");
		});

		/** `<b></b>` passes a raw-text check upstream but renders as nothing. */
		it("drops a message that strips to empty", () => {
			const onMessage = vi.fn();
			const state = publish(
				EMPTY_STATE,
				"session",
				[{ text: "<b></b>" }, { text: "real" }],
				{ onMessage },
			);
			expect(texts(state.messages)).toEqual(["real"]);
			// It never became a message, so nothing observes it.
			expect(onMessage).toHaveBeenCalledTimes(1);
		});
	});

	describe("onMessage", () => {
		it("fires once per message, with the text as it will render", () => {
			const onMessage = vi.fn();
			publish(EMPTY_STATE, "session", [{ text: "<b>a</b>" }, { text: "b" }], {
				onMessage,
			});
			expect(onMessage).toHaveBeenCalledTimes(2);
			expect(onMessage.mock.calls[0][0]).toMatchObject({ text: "a" });
		});

		it("drops a message on preventDefault, without consuming an id", () => {
			const state = publish(
				EMPTY_STATE,
				"action",
				[{ text: "summary", operation: "validate" }, { text: "keep" }],
				{
					onMessage: (e) => {
						if (e.operation === "validate") e.preventDefault();
					},
				},
			);
			expect(texts(state.messages)).toEqual(["keep"]);
			expect(state.messages[0].id).toBe(1);
		});

		it("retargets a message with setDisplay", () => {
			const state = publish(EMPTY_STATE, "action", [{ text: "a" }], {
				onMessage: (e) => e.setDisplay("toast"),
			});
			expect(state.messages[0].displayOverride).toBe("toast");
			expect(resolvePlacement(state.messages[0], {}, ALL)).toBe("toast");
		});

		it("sees the operation it can branch on", () => {
			const seen: unknown[] = [];
			publish(EMPTY_STATE, "action", [{ text: "a", operation: "save" }], {
				onMessage: (e) => seen.push(e.operation),
			});
			expect(seen).toEqual(["save"]);
		});
	});
});

describe("removeFrom", () => {
	const populated = () => {
		let state = publish(EMPTY_STATE, "action", [
			{ text: "summary", operation: "validate" },
			{ text: "blocked", operation: "save" },
		]);
		state = publish(state, "session", [
			{ text: "rule spoke", operation: "save" },
		]);
		return state;
	};

	it("removes only what the match accepts", () => {
		const state = removeFrom(
			populated(),
			"action",
			(m) => m.operation === "validate",
		);
		expect(texts(state.messages)).toEqual(["blocked", "rule spoke"]);
	});

	it("leaves a matching message in another bucket alone", () => {
		const state = removeFrom(
			populated(),
			"action",
			(m) => m.operation === "save",
		);
		expect(texts(state.messages)).toEqual(["summary", "rule spoke"]);
	});

	it("empties the bucket when the match takes everything", () => {
		const state = removeFrom(populated(), "action", () => true);
		expect(texts(state.messages)).toEqual(["rule spoke"]);
	});

	// Returning the same object lets React bail out of the re-render.
	it("keeps the same state object when nothing matched", () => {
		const state = populated();
		expect(removeFrom(state, "action", () => false)).toBe(state);
		expect(removeFrom(state, "load", () => true)).toBe(state);
	});

	it("does not reuse the ids it freed", () => {
		let state = removeFrom(populated(), "action", () => true);
		state = publish(state, "action", [{ text: "next" }]);
		expect(state.messages.at(-1)).toMatchObject({ id: 4, text: "next" });
	});
});

describe("resolvePlacement", () => {
	const message = (over: Partial<PublishedMessage> = {}): PublishedMessage => ({
		id: 1,
		bucket: "action",
		level: "negative",
		text: "x",
		...over,
	});

	it("sends each bucket to the head of its chain by default", () => {
		expect(resolvePlacement(message({ bucket: "load" }), {}, ALL)).toBe("top");
		expect(resolvePlacement(message({ bucket: "action" }), {}, ALL)).toBe(
			"actionbar",
		);
		expect(resolvePlacement(message({ bucket: "session" }), {}, ALL)).toBe(
			"toast",
		);
	});

	it("uses the chain head as the documented default", () => {
		expect(FALLBACK.load[0]).toBe("top");
		expect(FALLBACK.action[0]).toBe("actionbar");
		expect(FALLBACK.session[0]).toBe("toast");
	});

	it("lets the bucket option win over the default", () => {
		const options: FormMessageOptions = { action: { display: "bottom" } };
		expect(resolvePlacement(message(), options, ALL)).toBe("bottom");
	});

	it("lets an override win over the option", () => {
		const options: FormMessageOptions = { action: { display: "bottom" } };
		expect(
			resolvePlacement(message({ displayOverride: "top" }), options, ALL),
		).toBe("top");
	});

	it("resolves nowhere when hidden", () => {
		const options: FormMessageOptions = { action: { display: "hidden" } };
		expect(resolvePlacement(message(), options, ALL)).toBeNull();
	});

	it("never falls back from hidden, even with every placement mounted", () => {
		expect(
			resolvePlacement(message({ displayOverride: "hidden" }), {}, ALL),
		).toBeNull();
	});

	describe("fallback", () => {
		// The case that matters: hideActions with no external bar. An action
		// message carries "blocked by a rule", so dropping it is not an option.
		it("moves an action message to the bottom when no action bar is mounted", () => {
			expect(
				resolvePlacement(message(), {}, placements("top", "bottom", "toast")),
			).toBe("bottom");
		});

		it("walks the chain in order", () => {
			expect(resolvePlacement(message(), {}, placements("top", "toast"))).toBe(
				"top",
			);
			expect(resolvePlacement(message(), {}, placements("toast"))).toBe(
				"toast",
			);
		});

		it("falls back per bucket, not globally", () => {
			const only = placements("bottom");
			expect(resolvePlacement(message({ bucket: "load" }), {}, only)).toBe(
				"bottom",
			);
			expect(resolvePlacement(message({ bucket: "session" }), {}, only)).toBe(
				"bottom",
			);
		});

		it("falls back from an explicit option too", () => {
			const options: FormMessageOptions = { action: { display: "top" } };
			expect(resolvePlacement(message(), options, placements("bottom"))).toBe(
				"bottom",
			);
		});

		it("drops the message when nothing in the chain is mounted", () => {
			expect(resolvePlacement(message(), {}, placements())).toBeNull();
		});
	});
});

describe("wantedPlacement", () => {
	it("reports what was asked for, mounted or not", () => {
		const msg: PublishedMessage = {
			id: 1,
			bucket: "action",
			level: "negative",
			text: "x",
		};
		expect(wantedPlacement(msg, {})).toBe("actionbar");
		expect(wantedPlacement(msg, { action: { display: "hidden" } })).toBe(
			"hidden",
		);
		expect(wantedPlacement({ ...msg, displayOverride: "top" }, {})).toBe("top");
	});
});

describe("unclaimedMessages", () => {
	const built = () => publish(EMPTY_STATE, "action", [{ text: "blocked" }]);

	it("finds a message whose whole chain is unmounted", () => {
		expect(
			texts(unclaimedMessages(built(), {}, placements(), new Set())),
		).toEqual(["blocked"]);
	});

	it("finds nothing once any placement in the chain is mounted", () => {
		expect(
			unclaimedMessages(built(), {}, placements("toast"), new Set()),
		).toEqual([]);
	});

	it("ignores a bucket the consumer hid", () => {
		expect(
			unclaimedMessages(
				built(),
				{ action: { display: "hidden" } },
				placements(),
				new Set(),
			),
		).toEqual([]);
	});

	it("ignores a dismissed message", () => {
		const state = built();
		expect(
			unclaimedMessages(
				state,
				{},
				placements(),
				new Set([state.messages[0].id]),
			),
		).toEqual([]);
	});
});

describe("partition", () => {
	const build = () => {
		let s = publish(EMPTY_STATE, "load", [{ text: "scope conflict" }]);
		s = publish(s, "action", [{ text: "blocked", detail: "rule X^c5e3" }]);
		s = publish(s, "session", [{ text: "queued for review" }]);
		return s;
	};

	it("groups every message by the placement that will render it", () => {
		const byPlacement = partition(build(), {}, ALL, new Set());
		expect(texts(byPlacement.get("top") ?? [])).toEqual(["scope conflict"]);
		expect(texts(byPlacement.get("actionbar") ?? [])).toEqual(["blocked"]);
		expect(texts(byPlacement.get("toast") ?? [])).toEqual([
			"queued for review",
		]);
		expect(byPlacement.get("bottom")).toBeUndefined();
	});

	/** Nothing may render twice, or three renderers would each show it. */
	it("puts each message in exactly one placement", () => {
		const byPlacement = partition(build(), {}, ALL, new Set());
		const ids = [...byPlacement.values()].flat().map((m) => m.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(ids).toHaveLength(3);
	});

	it("keeps publish order within a placement, oldest first", () => {
		let s = publish(EMPTY_STATE, "action", [{ text: "first" }]);
		s = publish(s, "action", [{ text: "second" }], {}, "add");
		expect(
			texts(partition(s, {}, ALL, new Set()).get("actionbar") ?? []),
		).toEqual(["first", "second"]);
	});

	it("omits dismissed messages", () => {
		const state = build();
		const byPlacement = partition(
			state,
			{},
			ALL,
			new Set([state.messages[0].id]),
		);
		expect(byPlacement.get("top")).toBeUndefined();
		expect(byPlacement.get("actionbar")).toHaveLength(1);
	});

	it("hides the detail unless showDetail is on", () => {
		const off = partition(build(), {}, ALL, new Set()).get("actionbar")?.[0];
		expect(off?.detail).toBeUndefined();
		const on = partition(
			build(),
			{ action: { showDetail: true } },
			ALL,
			new Set(),
		).get("actionbar")?.[0];
		expect(on?.detail).toBe("rule X^c5e3");
	});

	/**
	 * `showDetail` is an `action`-bucket option; it must not gate a `detail` on
	 * a message from another bucket.
	 */
	it("shows a non-action bucket's detail regardless of showDetail", () => {
		const state = publish(EMPTY_STATE, "load", [
			{ text: "scope conflict", detail: "app: sn_incident" },
		]);
		const message = partition(state, {}, ALL, new Set()).get("top")?.[0];
		expect(message?.detail).toBe("app: sn_incident");
	});

	it("drops a hidden bucket entirely", () => {
		const byPlacement = partition(
			build(),
			{ session: { display: "hidden" } },
			ALL,
			new Set(),
		);
		expect(byPlacement.get("toast")).toBeUndefined();
		expect([...byPlacement.values()].flat()).toHaveLength(2);
	});

	it("collects two buckets pointed at the same placement", () => {
		const byPlacement = partition(
			build(),
			{ session: { display: "actionbar" } },
			ALL,
			new Set(),
		);
		expect(texts(byPlacement.get("actionbar") ?? [])).toEqual([
			"blocked",
			"queued for review",
		]);
	});
});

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
		act(() => {
			result.current.register("toast");
			publishEarly("session", [{ text: "a" }]);
		});
		expect(first).not.toHaveBeenCalled();
		expect(second).toHaveBeenCalledOnce();
	});
});
