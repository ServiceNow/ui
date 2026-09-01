/**
 * The message service behind a form's notifications — one instance per
 * `<NowForm>`. Holds every form-level message and decides which slot each one
 * belongs to.
 *
 * Publishers push with `set` (start a batch) and `add` (contribute to it).
 * Renderers pull with `messagesFor`, naming the slot they offer, and register
 * that slot so the service knows what exists.
 */

import {
	STRIP_MARKUP_DEFAULT,
	stripMessageHtml,
} from "@servicenow/core-components";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Which kind of message it is. Selects the options and the default slot. */
export type MessageBucket = "load" | "action" | "session";

/** Where a message renders. `'hidden'` means no renderer receives it. */
export type MessageSlot = "top" | "bottom" | "actionbar" | "toast" | "hidden";

export type MessageLevel = "info" | "warning" | "error";

/**
 * What produced a message. Not used to pick a slot — it's the handle
 * {@link FormMessageOptions.onMessage} matches on.
 */
export type MessageOperation =
	| "load"
	| "validate"
	| "save"
	| "delete"
	| "ui-action";

/** A message as published, before the service stamps it. */
export type MessageInput = {
	operation?: MessageOperation;
	/** @default "info" */
	level?: MessageLevel;
	text: string;
	/** The server's raw diagnostic, shown per `action.showDetail`. */
	detail?: string;
};

/** A message as stored and returned: render-ready. */
export type FormMessage = {
	/** Stamped on every publish, never reused — this is what makes dismissal work. */
	id: number;
	bucket: MessageBucket;
	operation?: MessageOperation;
	level: MessageLevel;
	text: string;
	detail?: string;
	/** Set by `onMessage`; wins over the bucket's `display` option. */
	displayOverride?: MessageSlot;
};

/** Passed to `onMessage` once per published message. */
export type FormMessageEvent = FormMessage & {
	/** Drop the message. It is never stored and no renderer sees it. */
	preventDefault: () => void;
	/** Send it somewhere other than its bucket's slot. */
	setDisplay: (slot: MessageSlot) => void;
};

export type BucketOptions = {
	/** Where this bucket's messages go. Defaults to the head of its fallback chain. */
	display?: MessageSlot;
	/** Reduce message text to its text content before storing it. */
	stripMarkup?: boolean;
};

export type FormMessageOptions = {
	load?: BucketOptions;
	action?: BucketOptions & {
		/**
		 * Also render the server's raw diagnostic. It names the business rule and
		 * its sys_id, so it's for developer and admin surfaces.
		 *
		 * @default false
		 */
		showDetail?: boolean;
	};
	session?: BucketOptions;
	/**
	 * Fired once per message as it is published — not per render. Veto with
	 * `preventDefault()`, retarget with `setDisplay()`.
	 */
	onMessage?: (event: FormMessageEvent) => void;
};

/**
 * Each bucket's slot preference, most wanted first. The head is the bucket's
 * default; the rest is where a message goes when nothing offers the slot it
 * asked for.
 */
export const FALLBACK: Record<MessageBucket, readonly MessageSlot[]> = {
	load: ["top", "bottom", "actionbar", "toast"],
	action: ["actionbar", "bottom", "top", "toast"],
	session: ["toast", "top", "bottom", "actionbar"],
};

const STRIP_BY_DEFAULT: Record<MessageBucket, boolean> = {
	// Same default as `toFormMessages` in core — keep them equal.
	load: STRIP_MARKUP_DEFAULT,
	// A rule may pass markup to gs.addInfoMessage.
	session: true,
	// Ours, or the platform's plain abort text.
	action: false,
};

export type MessagesState = {
	messages: readonly FormMessage[];
	nextId: number;
};

export const EMPTY_STATE: MessagesState = { messages: [], nextId: 1 };

const NO_MESSAGES: readonly FormMessage[] = [];
const NO_SLOTS: ReadonlySet<MessageSlot> = new Set();
const NO_DISMISSALS: ReadonlySet<number> = new Set();

/* ─── pure core: `publish` / `resolveSlot` / `partition` need no React ─── */

/**
 * Store `inputs` under `bucket`. `"set"` drops whatever the bucket held first;
 * `"add"` appends to it.
 *
 * `onMessage` runs here rather than at render time, so it fires once per
 * message and sees the text as it will be rendered.
 */
export function publish(
	state: MessagesState,
	bucket: MessageBucket,
	inputs: readonly MessageInput[],
	options: FormMessageOptions = {},
	mode: "set" | "add" = "add",
): MessagesState {
	const kept =
		mode === "set"
			? state.messages.filter((m) => m.bucket !== bucket)
			: state.messages;
	// By length, not identity: `filter` allocates even when it removes nothing,
	// and a submit clears two buckets that are usually already empty.
	const dropped = kept.length !== state.messages.length;
	if (inputs.length === 0) {
		return dropped ? { ...state, messages: kept } : state;
	}

	const strip = options[bucket]?.stripMarkup ?? STRIP_BY_DEFAULT[bucket];
	const added: FormMessage[] = [];
	let nextId = state.nextId;

	for (const input of inputs) {
		const text = strip ? stripMessageHtml(input.text) : input.text;
		// `<b></b>` passes a raw-text check upstream but strips to nothing, and an
		// empty card is worse than no card.
		if (text.trim() === "") continue;

		const message: FormMessage = {
			id: nextId,
			bucket,
			level: input.level ?? "info",
			text,
			...(input.operation ? { operation: input.operation } : {}),
			...(input.detail
				? { detail: strip ? stripMessageHtml(input.detail) : input.detail }
				: {}),
		};

		let prevented = false;
		let override: MessageSlot | undefined;
		options.onMessage?.({
			...message,
			preventDefault: () => {
				prevented = true;
			},
			setDisplay: (slot) => {
				override = slot;
			},
		});
		if (prevented) continue;

		nextId += 1;
		added.push(override ? { ...message, displayOverride: override } : message);
	}

	if (added.length === 0) {
		return dropped ? { ...state, messages: kept } : state;
	}
	return { messages: [...kept, ...added], nextId };
}

/** Drop the messages in `bucket` that `match` accepts, keeping the rest. */
export function removeFrom(
	state: MessagesState,
	bucket: MessageBucket,
	match: (message: FormMessage) => boolean,
): MessagesState {
	const kept = state.messages.filter((m) => m.bucket !== bucket || !match(m));
	return kept.length === state.messages.length
		? state
		: { ...state, messages: kept };
}

/**
 * The slot a message renders in, or `null` when nothing will show it — either
 * because it asked to be hidden, or because no renderer in its bucket's chain
 * is mounted.
 */
export function resolveSlot(
	message: FormMessage,
	options: FormMessageOptions,
	registered: ReadonlySet<MessageSlot>,
): MessageSlot | null {
	const wanted = wantedSlot(message, options);
	// An explicit `hidden` is a choice, not an absence — never fall back from it.
	if (wanted === "hidden") return null;
	if (registered.has(wanted)) return wanted;
	return FALLBACK[message.bucket].find((slot) => registered.has(slot)) ?? null;
}

/** The slot a message asks for, before checking whether anything offers it. */
export function wantedSlot(
	message: FormMessage,
	options: FormMessageOptions,
): MessageSlot {
	return (
		message.displayOverride ??
		options[message.bucket]?.display ??
		FALLBACK[message.bucket][0]
	);
}

/**
 * Messages that will never be seen: they asked for a real slot, and nothing in
 * their bucket's chain is mounted. `'hidden'` messages are excluded — those were
 * suppressed on purpose.
 */
export function unclaimedMessages(
	state: MessagesState,
	options: FormMessageOptions,
	registered: ReadonlySet<MessageSlot>,
	dismissed: ReadonlySet<number>,
): FormMessage[] {
	return state.messages.filter(
		(m) =>
			!dismissed.has(m.id) &&
			wantedSlot(m, options) !== "hidden" &&
			resolveSlot(m, options, registered) === null,
	);
}

/**
 * Group every live message by the slot that will render it. Messages come back
 * render-ready: dismissed ones are gone, and `detail` is present only where the
 * options asked for it.
 */
export function partition(
	state: MessagesState,
	options: FormMessageOptions,
	registered: ReadonlySet<MessageSlot>,
	dismissed: ReadonlySet<number>,
): Map<MessageSlot, FormMessage[]> {
	const bySlot = new Map<MessageSlot, FormMessage[]>();
	const showActionDetail = options.action?.showDetail ?? false;
	for (const message of state.messages) {
		if (dismissed.has(message.id)) continue;
		const slot = resolveSlot(message, options, registered);
		if (!slot) continue;
		// `showDetail` is an `action`-bucket option; a `load`/`session` message
		// with a `detail` (none exist today) always shows it.
		const showDetail = message.bucket !== "action" || showActionDetail;
		const ready =
			message.detail && !showDetail
				? { ...message, detail: undefined }
				: message;
		const group = bySlot.get(slot);
		if (group) group.push(ready);
		else bySlot.set(slot, [ready]);
	}
	return bySlot;
}

/* ─── the hook ─── */

export type FormMessagesService = {
	/** Start a new batch for this bucket: drop what it held, store these. */
	set: (bucket: MessageBucket, messages: readonly MessageInput[]) => void;
	/** Add to the bucket's current batch. */
	add: (bucket: MessageBucket, messages: readonly MessageInput[]) => void;
	/**
	 * Drop the messages in a bucket that `match` accepts. For when something
	 * invalidates part of what a bucket holds but not all of it;
	 * `set(bucket, [])` drops the lot.
	 */
	remove: (
		bucket: MessageBucket,
		match: (message: FormMessage) => boolean,
	) => void;
	/** Hide one message. Only the toast renderer offers this to the user. */
	dismiss: (id: number) => void;
	/** What a renderer offering `slot` should show. Stable, ordered oldest-first. */
	messagesFor: (slot: MessageSlot) => readonly FormMessage[];
	/**
	 * Announce that a renderer for `slot` is mounted; returns its cleanup. Call
	 * from an effect — resolution falls back to another slot while a slot is
	 * unregistered.
	 */
	register: (slot: MessageSlot) => () => void;
};

export function useFormMessages(
	options: FormMessageOptions = {},
): FormMessagesService {
	const [state, setState] = useState<MessagesState>(EMPTY_STATE);
	const [registered, setRegistered] =
		useState<ReadonlySet<MessageSlot>>(NO_SLOTS);
	const [dismissed, setDismissed] =
		useState<ReadonlySet<number>>(NO_DISMISSALS);

	// Read through a ref so an inline `options={{ … }}` literal doesn't
	// invalidate `set`/`add` every render. Assigned during render, so a publish
	// never calls a stale `onMessage`.
	const optionsRef = useRef(options);
	optionsRef.current = options;

	const set = useCallback(
		(bucket: MessageBucket, messages: readonly MessageInput[]) => {
			setState((prev) =>
				publish(prev, bucket, messages, optionsRef.current, "set"),
			);
		},
		[],
	);
	const add = useCallback(
		(bucket: MessageBucket, messages: readonly MessageInput[]) => {
			setState((prev) =>
				publish(prev, bucket, messages, optionsRef.current, "add"),
			);
		},
		[],
	);
	const remove = useCallback(
		(bucket: MessageBucket, match: (message: FormMessage) => boolean) => {
			setState((prev) => removeFrom(prev, bucket, match));
		},
		[],
	);
	const dismiss = useCallback((id: number) => {
		setDismissed((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
	}, []);

	const register = useCallback((slot: MessageSlot) => {
		setRegistered((prev) => (prev.has(slot) ? prev : new Set(prev).add(slot)));
		return () =>
			setRegistered((prev) => {
				if (!prev.has(slot)) return prev;
				const next = new Set(prev);
				next.delete(slot);
				return next;
			});
	}, []);

	// Only what the partition reads, as primitives so an inline literal doesn't
	// rebuild it every render. `stripMarkup` and `onMessage` are absent because
	// they act at publish time, through the ref above.
	const loadDisplay = options.load?.display;
	const actionDisplay = options.action?.display;
	const actionShowDetail = options.action?.showDetail;
	const sessionDisplay = options.session?.display;
	const displayOptions = useMemo<FormMessageOptions>(
		() => ({
			load: { display: loadDisplay },
			action: { display: actionDisplay, showDetail: actionShowDetail },
			session: { display: sessionDisplay },
		}),
		[loadDisplay, actionDisplay, actionShowDetail, sessionDisplay],
	);

	const bySlot = useMemo(
		() => partition(state, displayOptions, registered, dismissed),
		[state, displayOptions, registered, dismissed],
	);

	const messagesFor = useCallback(
		(slot: MessageSlot) => bySlot.get(slot) ?? NO_MESSAGES,
		[bySlot],
	);

	// Warn once per message, not once per render: this effect reruns whenever the
	// partition changes.
	const warned = useRef<Set<number>>(new Set());
	useEffect(() => {
		for (const message of unclaimedMessages(
			state,
			displayOptions,
			registered,
			dismissed,
		)) {
			if (warned.current.has(message.id)) continue;
			warned.current.add(message.id);
			const from = message.operation ? ` from ${message.operation}` : "";
			console.warn(
				`[ui-components] A "${message.bucket}" message${from} asked for the "${wantedSlot(message, displayOptions)}" slot and has nowhere to render — no <FormMessages> offers any of ${FALLBACK[message.bucket].join(", ")}.`,
			);
		}
	}, [state, displayOptions, registered, dismissed]);

	return useMemo(
		() => ({ set, add, remove, dismiss, messagesFor, register }),
		[set, add, remove, dismiss, messagesFor, register],
	);
}
