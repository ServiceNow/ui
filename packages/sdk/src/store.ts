/**
 * The minimal observable-state contract every SDK controller implements.
 *
 * It's deliberately the shape React's `useSyncExternalStore` and Svelte's
 * store contract both consume directly, and that Vue (`shallowRef` +
 * `subscribe`), Angular (`signal` + `subscribe`) and Lit (a
 * `ReactiveController` calling `requestUpdate`) adapt in a few lines: an
 * adapter subscribes, and on every notification reads `getState()` and
 * re-renders. State objects are replaced, never mutated, so an identity
 * check is enough to tell whether anything changed.
 */

/**
 * Read-only view of a controller's state.
 *
 * @category Controllers
 */
export type Store<S> = {
	/** The current state. The same object until something changes. */
	getState: () => S;
	/**
	 * Call `listener` after every state change. Returns the unsubscribe
	 * function.
	 */
	subscribe: (listener: () => void) => () => void;
};

/**
 * A {@link Store} its owner can also write to. Controllers use one
 * internally and hand out only the read side.
 *
 * @category Controllers
 */
export type WritableStore<S> = Store<S> & {
	/**
	 * Replace the state — with `next`, or with what `next(prev)` returns.
	 * Listeners run only when the new state is a different object.
	 */
	setState: (next: S | ((prev: S) => S)) => void;
};

/**
 * Create a {@link WritableStore} holding `initial`.
 *
 * @category Controllers
 */
export function createStore<S>(initial: S): WritableStore<S> {
	let state = initial;
	const listeners = new Set<() => void>();
	return {
		getState: () => state,
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		setState(next) {
			const value =
				typeof next === "function" ? (next as (prev: S) => S)(state) : next;
			if (Object.is(value, state)) return;
			state = value;
			for (const listener of [...listeners]) listener();
		},
	};
}

/**
 * The message of a thrown value: `Error.message`, else `String(value)`.
 *
 * @internal
 */
export function errorMessage(e: unknown): string {
	return e instanceof Error ? e.message : String(e);
}
