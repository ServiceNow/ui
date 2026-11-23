/**
 * The message service behind a form's notifications — one instance per
 * `<NowForm>`. Holds every form-level message and decides which placement each one
 * belongs to.
 *
 * Publishers push with `set` (start a batch) and `add` (contribute to it).
 * Renderers pull with `messagesFor`, naming the placement they offer, and register
 * that placement so the service knows what exists.
 */

import { STRIP_MARKUP_DEFAULT, stripMessageHtml } from "@servicenow/ui-sdk";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Which kind of message it is. Selects the options and the default placement. */
export type MessageBucket = "load" | "action" | "session";

/** Where a message renders. `'hidden'` means no renderer receives it. */
export type MessagePlacement =
	| "top"
	| "bottom"
	| "actionbar"
	| "toast"
	| "hidden";

/** Severity. `negative` renders `role="alert"`; `caution` and `neutral` render `role="status"`. */
export type MessageLevel = "neutral" | "caution" | "negative";

/**
 * What produced a message. Not used to pick a placement: it's the handle
 * {@link FormMessageOptions.onMessage} matches on. Absent on `session`
 * messages and on `onSubmit`'s `setFormMessages` output.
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
	/** @default "neutral" */
	level?: MessageLevel;
	text: string;
	/** The server's raw diagnostic, shown per `action.showDetail`. */
	detail?: string;
};

/** A message as stored and returned: render-ready. */
export type PublishedMessage = {
	/** Stamped on every publish, never reused — this is what makes dismissal work. */
	id: number;
	bucket: MessageBucket;
	operation?: MessageOperation;
	level: MessageLevel;
	text: string;
	detail?: string;
	/** Set by `onMessage`; wins over the bucket's `display` option. */
	displayOverride?: MessagePlacement;
};

/** Passed to `onMessage` once per published message. */
export type FormMessageEvent = PublishedMessage & {
	/** Drop the message. It is never stored and no renderer sees it. */
	preventDefault: () => void;
	/** Send it somewhere other than its bucket's placement. */
	setDisplay: (placement: MessagePlacement) => void;
};

export type BucketOptions = {
	/** Where this bucket's messages go. Defaults to the head of its fallback chain. */
	display?: MessagePlacement;
	/**
	 * Reduce message text (and `detail`) to its text content before storing
	 * it. Defaults to `true` for `load` and `session`, `false` for `action`.
	 */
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
	 * Fired as each message is published — not per render. It runs inside a
	 * state updater, so StrictMode in development can call it twice; keep it
	 * free of side effects. Veto with `preventDefault()`, retarget with
	 * `setDisplay()`.
	 */
	onMessage?: (event: FormMessageEvent) => void;
};

/**
 * Each bucket's placement preference, most wanted first. The head is the bucket's
 * default; the rest is where a message goes when nothing offers the placement it
 * asked for.
 */
export const FALLBACK: Record<MessageBucket, readonly MessagePlacement[]> = {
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
	messages: readonly PublishedMessage[];
	nextId: number;
};

export const EMPTY_STATE: MessagesState = { messages: [], nextId: 1 };

const NO_MESSAGES: readonly PublishedMessage[] = [];
const NO_PLACEMENTS: ReadonlySet<MessagePlacement> = new Set();
const NO_DISMISSALS: ReadonlySet<number> = new Set();

/* ─── pure core: `publish` / `resolvePlacement` / `partition` need no React ─── */

/**
 * Store `inputs` under `bucket`. `"set"` drops whatever the bucket held first;
 * `"add"` appends to it.
 *
 * `onMessage` runs here rather than at render time, so it fires per published
 * message (not per render) and sees the text as it will be rendered. Callers
 * invoke this inside a state updater, which StrictMode may double-invoke.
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
	const added: PublishedMessage[] = [];
	let nextId = state.nextId;

	for (const input of inputs) {
		const text = strip ? stripMessageHtml(input.text) : input.text;
		// `<b></b>` passes a raw-text check upstream but strips to nothing, and an
		// empty card is worse than no card.
		if (text.trim() === "") continue;

		const message: PublishedMessage = {
			id: nextId,
			bucket,
			level: input.level ?? "neutral",
			text,
			...(input.operation ? { operation: input.operation } : {}),
			...(input.detail
				? { detail: strip ? stripMessageHtml(input.detail) : input.detail }
				: {}),
		};

		let prevented = false;
		let override: MessagePlacement | undefined;
		options.onMessage?.({
			...message,
			preventDefault: () => {
				prevented = true;
			},
			setDisplay: (placement) => {
				override = placement;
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
	match: (message: PublishedMessage) => boolean,
): MessagesState {
	const kept = state.messages.filter((m) => m.bucket !== bucket || !match(m));
	return kept.length === state.messages.length
		? state
		: { ...state, messages: kept };
}

/**
 * The placement a message renders in, or `null` when nothing will show it — either
 * because it asked to be hidden, or because no renderer in its bucket's chain
 * is mounted.
 */
export function resolvePlacement(
	message: PublishedMessage,
	options: FormMessageOptions,
	registered: ReadonlySet<MessagePlacement>,
): MessagePlacement | null {
	const wanted = wantedPlacement(message, options);
	// An explicit `hidden` is a choice, not an absence — never fall back from it.
	if (wanted === "hidden") return null;
	if (registered.has(wanted)) return wanted;
	return (
		FALLBACK[message.bucket].find((placement) => registered.has(placement)) ??
		null
	);
}

/** The placement a message asks for, before checking whether anything offers it. */
export function wantedPlacement(
	message: PublishedMessage,
	options: FormMessageOptions,
): MessagePlacement {
	return (
		message.displayOverride ??
		options[message.bucket]?.display ??
		FALLBACK[message.bucket][0]
	);
}

/**
 * Messages that will never be seen: they asked for a real placement, and nothing in
 * their bucket's chain is mounted. `'hidden'` messages are excluded — those were
 * suppressed on purpose.
 */
export function unclaimedMessages(
	state: MessagesState,
	options: FormMessageOptions,
	registered: ReadonlySet<MessagePlacement>,
	dismissed: ReadonlySet<number>,
): PublishedMessage[] {
	return state.messages.filter(
		(m) =>
			!dismissed.has(m.id) &&
			wantedPlacement(m, options) !== "hidden" &&
			resolvePlacement(m, options, registered) === null,
	);
}

/**
 * Group every live message by the placement that will render it. Messages come back
 * render-ready: dismissed ones are gone, and `detail` is present only where the
 * options asked for it.
 */
export function partition(
	state: MessagesState,
	options: FormMessageOptions,
	registered: ReadonlySet<MessagePlacement>,
	dismissed: ReadonlySet<number>,
): Map<MessagePlacement, PublishedMessage[]> {
	const byPlacement = new Map<MessagePlacement, PublishedMessage[]>();
	const showActionDetail = options.action?.showDetail ?? false;
	for (const message of state.messages) {
		if (dismissed.has(message.id)) continue;
		const placement = resolvePlacement(message, options, registered);
		if (!placement) continue;
		// `showDetail` is an `action`-bucket option; a `load`/`session` message
		// with a `detail` (none exist today) always shows it.
		const showDetail = message.bucket !== "action" || showActionDetail;
		const ready =
			message.detail && !showDetail
				? { ...message, detail: undefined }
				: message;
		const group = byPlacement.get(placement);
		if (group) group.push(ready);
		else byPlacement.set(placement, [ready]);
	}
	return byPlacement;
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
		match: (message: PublishedMessage) => boolean,
	) => void;
	/** Hide one message. Only the toast renderer offers this to the user. */
	dismiss: (id: number) => void;
	/** What a renderer offering `placement` should show. Stable, ordered oldest-first. */
	messagesFor: (placement: MessagePlacement) => readonly PublishedMessage[];
	/**
	 * Announce that a renderer for `placement` is mounted; returns its cleanup. Call
	 * from an effect — resolution falls back to another placement while a placement is
	 * unregistered.
	 */
	register: (placement: MessagePlacement) => () => void;
};

export function useFormMessages(
	options: FormMessageOptions = {},
): FormMessagesService {
	const [state, setState] = useState<MessagesState>(EMPTY_STATE);
	const [registered, setRegistered] =
		useState<ReadonlySet<MessagePlacement>>(NO_PLACEMENTS);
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
		(bucket: MessageBucket, match: (message: PublishedMessage) => boolean) => {
			setState((prev) => removeFrom(prev, bucket, match));
		},
		[],
	);
	const dismiss = useCallback((id: number) => {
		setDismissed((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
	}, []);

	const register = useCallback((placement: MessagePlacement) => {
		setRegistered((prev) =>
			prev.has(placement) ? prev : new Set(prev).add(placement),
		);
		return () =>
			setRegistered((prev) => {
				if (!prev.has(placement)) return prev;
				const next = new Set(prev);
				next.delete(placement);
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

	const byPlacement = useMemo(
		() => partition(state, displayOptions, registered, dismissed),
		[state, displayOptions, registered, dismissed],
	);

	const messagesFor = useCallback(
		(placement: MessagePlacement) => byPlacement.get(placement) ?? NO_MESSAGES,
		[byPlacement],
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
				`[ui] A "${message.bucket}" message${from} asked for the "${wantedPlacement(message, displayOptions)}" placement and has nowhere to render — no <FormMessages> offers any of ${FALLBACK[message.bucket].join(", ")}.`,
			);
		}
	}, [state, displayOptions, registered, dismissed]);

	return useMemo(
		() => ({ set, add, remove, dismiss, messagesFor, register }),
		[set, add, remove, dismiss, messagesFor, register],
	);
}
