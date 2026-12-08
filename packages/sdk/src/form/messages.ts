/**
 * Form-message routing — the pure core behind a form's notification service.
 * Holds every form-level message and decides which placement each one belongs
 * to. Framework-free: an adapter keeps a {@link MessagesState} in whatever
 * reactive container it has (or uses {@link createFormMessages}) and renders
 * {@link partition}'s output.
 */

import { STRIP_MARKUP_DEFAULT, stripMessageHtml } from "../glide/messages";
import { createStore, type Store } from "../store";

/**
 * Which kind of message it is. Selects the options and the default placement.
 *
 * @category Form Model
 */
export type MessageBucket = "load" | "action" | "session";

/**
 * Where a message renders. `'hidden'` means no renderer receives it.
 *
 * @category Form Model
 */
export type MessagePlacement =
	| "top"
	| "bottom"
	| "actionbar"
	| "toast"
	| "hidden";

/**
 * Severity. `negative` renders `role="alert"`; `caution` and `neutral` render `role="status"`.
 *
 * @category Form Model
 */
export type MessageLevel = "neutral" | "caution" | "negative";

/**
 * What produced a message. Not used to pick a placement: it's the handle
 * {@link FormMessageOptions.onMessage} matches on.
 *
 * @category Form Model
 */
export type MessageOperation =
	| "load"
	| "validate"
	| "save"
	| "delete"
	| "ui-action";

/**
 * A message as published, before the service stamps it.
 *
 * @category Form Model
 */
export type MessageInput = {
	operation?: MessageOperation;
	/** @default "neutral" */
	level?: MessageLevel;
	text: string;
	/** The server's raw diagnostic, shown per `action.showDetail`. */
	detail?: string;
};

/**
 * A message as stored and returned: render-ready.
 *
 * @category Form Model
 */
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

/**
 * Passed to `onMessage` once per published message.
 *
 * @category Form Model
 */
export type FormMessageEvent = PublishedMessage & {
	/** Drop the message. It is never stored and no renderer sees it. */
	preventDefault: () => void;
	/** Send it somewhere other than its bucket's placement. */
	setDisplay: (placement: MessagePlacement) => void;
};

/**
 * Per-bucket options: where its messages render and whether their markup is
 * stripped.
 *
 * @category Form Model
 */
export type BucketOptions = {
	/** Where this bucket's messages go. Defaults to the head of its fallback chain. */
	display?: MessagePlacement;
	/**
	 * Reduce message text (and `detail`) to its text content before storing
	 * it. Defaults to `true` for `load` and `session`, `false` for `action`.
	 */
	stripMarkup?: boolean;
};

/**
 * Where each kind of form message renders, plus a hook to observe, suppress
 * or retarget each one as it is published.
 *
 * @category Form Model
 */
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
 *
 * @category Form Model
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

/**
 * Every stored message, plus the next id to stamp. Treat as immutable: the
 * functions here return a new state, or the same one when nothing changed.
 *
 * @category Form Model
 */
export type MessagesState = {
	messages: readonly PublishedMessage[];
	nextId: number;
};

/**
 * The state of a form with no messages.
 *
 * @category Form Model
 */
export const EMPTY_STATE: MessagesState = { messages: [], nextId: 1 };

const NO_MESSAGES: readonly PublishedMessage[] = [];
const NO_PLACEMENTS: ReadonlySet<MessagePlacement> = new Set();
const NO_DISMISSALS: ReadonlySet<number> = new Set();

/**
 * Store `inputs` under `bucket`. `"set"` drops whatever the bucket held first;
 * `"add"` appends to it.
 *
 * `onMessage` runs here rather than at render time, so it fires per published
 * message (not per render) and sees the text as it will be rendered. Callers
 * invoke this inside a state updater, which StrictMode may double-invoke.
 *
 * @category Form Model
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

/**
 * Drop the messages in `bucket` that `match` accepts, keeping the rest.
 *
 * @category Form Model
 */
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
 *
 * @category Form Model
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

/**
 * The placement a message asks for, before checking whether anything offers it.
 *
 * @category Form Model
 */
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
 *
 * @category Form Model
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
 *
 * @category Form Model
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

/* ─── the service ─── */

/**
 * The state behind a {@link FormMessagesService}.
 *
 * @category Form Model
 */
export type FormMessagesServiceState = {
	messages: MessagesState;
	/** Placements a renderer is mounted for. */
	registered: ReadonlySet<MessagePlacement>;
	/** Ids the user dismissed. */
	dismissed: ReadonlySet<number>;
	/** The placement-relevant options the partition is computed with. */
	display: FormMessageOptions;
};

/**
 * One form's message service. Publishers push with `set` (start a batch) and
 * `add` (contribute to it). Renderers pull with `messagesFor`, naming the
 * placement they offer, and `register` that placement so the service knows
 * what exists.
 *
 * @category Form Model
 */
export type FormMessagesService = Store<FormMessagesServiceState> & {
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
	/** Hide one message. */
	dismiss: (id: number) => void;
	/**
	 * What a renderer offering `placement` should show, ordered oldest-first.
	 * The same array until the partition changes.
	 */
	messagesFor: (placement: MessagePlacement) => readonly PublishedMessage[];
	/**
	 * Announce that a renderer for `placement` is mounted; returns its
	 * cleanup. Resolution falls back to another placement while a placement is
	 * unregistered.
	 */
	register: (placement: MessagePlacement) => () => void;
	/**
	 * Replace the options. `stripMarkup` and `onMessage` apply from the next
	 * publish on; a change to a placement option re-partitions (and notifies)
	 * only when it differs by value.
	 */
	setOptions: (options: FormMessageOptions) => void;
	/**
	 * `console.warn` once per message that has nowhere to render. Call it once
	 * the UI has settled (after renderers had their chance to register), not on
	 * every change.
	 */
	warnUnclaimed: () => void;
};

/** Only what `partition` reads, so an equal-by-value change is a no-op. */
function displayOptionsOf(options: FormMessageOptions): FormMessageOptions {
	return {
		load: { display: options.load?.display },
		action: {
			display: options.action?.display,
			showDetail: options.action?.showDetail,
		},
		session: { display: options.session?.display },
	};
}

function sameDisplay(a: FormMessageOptions, b: FormMessageOptions): boolean {
	return (
		a.load?.display === b.load?.display &&
		a.action?.display === b.action?.display &&
		a.action?.showDetail === b.action?.showDetail &&
		a.session?.display === b.session?.display
	);
}

/**
 * Create a form's message service.
 *
 *     const messages = createFormMessages({ action: { display: "top" } })
 *     messages.register("top")
 *     messages.set("action", [{ level: "negative", text: "Blocked." }])
 *     messages.messagesFor("top") // → [{ id: 1, text: "Blocked.", … }]
 *
 * @category Form Model
 */
export function createFormMessages(
	initialOptions: FormMessageOptions = {},
): FormMessagesService {
	let options = initialOptions;
	const store = createStore<FormMessagesServiceState>({
		messages: EMPTY_STATE,
		registered: NO_PLACEMENTS,
		dismissed: NO_DISMISSALS,
		display: displayOptionsOf(initialOptions),
	});

	let cachedFor: FormMessagesServiceState | null = null;
	let cachedPartition = new Map<MessagePlacement, PublishedMessage[]>();
	const byPlacement = () => {
		const s = store.getState();
		if (s !== cachedFor) {
			cachedFor = s;
			cachedPartition = partition(
				s.messages,
				s.display,
				s.registered,
				s.dismissed,
			);
		}
		return cachedPartition;
	};

	const warned = new Set<number>();

	return {
		getState: store.getState,
		subscribe: store.subscribe,
		set(bucket, messages) {
			store.setState((s) => {
				const next = publish(s.messages, bucket, messages, options, "set");
				return next === s.messages ? s : { ...s, messages: next };
			});
		},
		add(bucket, messages) {
			store.setState((s) => {
				const next = publish(s.messages, bucket, messages, options, "add");
				return next === s.messages ? s : { ...s, messages: next };
			});
		},
		remove(bucket, match) {
			store.setState((s) => {
				const next = removeFrom(s.messages, bucket, match);
				return next === s.messages ? s : { ...s, messages: next };
			});
		},
		dismiss(id) {
			store.setState((s) =>
				s.dismissed.has(id)
					? s
					: { ...s, dismissed: new Set(s.dismissed).add(id) },
			);
		},
		messagesFor: (placement) => byPlacement().get(placement) ?? NO_MESSAGES,
		register(placement) {
			store.setState((s) =>
				s.registered.has(placement)
					? s
					: { ...s, registered: new Set(s.registered).add(placement) },
			);
			return () =>
				store.setState((s) => {
					if (!s.registered.has(placement)) return s;
					const registered = new Set(s.registered);
					registered.delete(placement);
					return { ...s, registered };
				});
		},
		setOptions(next) {
			options = next;
			store.setState((s) =>
				sameDisplay(s.display, next)
					? s
					: { ...s, display: displayOptionsOf(next) },
			);
		},
		warnUnclaimed() {
			const s = store.getState();
			for (const message of unclaimedMessages(
				s.messages,
				s.display,
				s.registered,
				s.dismissed,
			)) {
				if (warned.has(message.id)) continue;
				warned.add(message.id);
				const from = message.operation ? ` from ${message.operation}` : "";
				console.warn(
					`[ui] A "${message.bucket}" message${from} asked for the "${wantedPlacement(message, s.display)}" placement and has nowhere to render — no <FormMessages> offers any of ${FALLBACK[message.bucket].join(", ")}.`,
				);
			}
		},
	};
}
