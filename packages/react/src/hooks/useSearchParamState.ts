import { useCallback, useMemo, useSyncExternalStore } from "react";

export type UseSearchParamStateOptions<T> = {
	/**
	 * Turn the parameter text into a value. Without it, the value is the text.
	 */
	parse?: (raw: string) => T;
	/**
	 * Turn a value into the parameter text.
	 * @default String
	 */
	serialize?: (value: T) => string;
	/**
	 * `"push"` adds a history entry for each change, so Back undoes it.
	 * @default "replace"
	 */
	history?: "replace" | "push";
};

/** Takes a value, or an updater that gets the value the URL holds now. */
export type SearchParamSetter<T> = (next: T | ((previous: T) => T)) => void;

const SEARCH_PARAM_CHANGE_EVENT = "ds-searchparamchange";

function subscribe(onChange: () => void) {
	window.addEventListener("popstate", onChange);
	window.addEventListener(SEARCH_PARAM_CHANGE_EVENT, onChange);
	return () => {
		window.removeEventListener("popstate", onChange);
		window.removeEventListener(SEARCH_PARAM_CHANGE_EVENT, onChange);
	};
}

function notifyAll() {
	window.dispatchEvent(new Event(SEARCH_PARAM_CHANGE_EVENT));
}

function getSearch() {
	return window.location.search;
}

function getServerSearch() {
	return "";
}

function identity<T>(raw: string): T {
	return raw as T;
}

function readValue<T>(
	search: string,
	key: string,
	defaultValue: T,
	parse: (raw: string) => T,
): T {
	const raw = new URLSearchParams(search).get(key);
	return raw === null ? defaultValue : parse(raw);
}

export function useSearchParamState(
	key: string,
	defaultValue: string,
	options?: UseSearchParamStateOptions<string>,
): [string, SearchParamSetter<string>];
export function useSearchParamState<T>(
	key: string,
	defaultValue: T,
	options: UseSearchParamStateOptions<T> & { parse: (raw: string) => T },
): [T, SearchParamSetter<T>];
export function useSearchParamState<T>(
	key: string,
	defaultValue: T,
	{
		parse = identity,
		serialize = String,
		history = "replace",
	}: UseSearchParamStateOptions<T> = {},
): [T, SearchParamSetter<T>] {
	const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
	const raw = new URLSearchParams(search).get(key);

	const value = useMemo(
		() => (raw === null ? defaultValue : parse(raw)),
		[raw, defaultValue, parse],
	);

	const setValue = useCallback<SearchParamSetter<T>>(
		(next) => {
			const url = new URL(window.location.href);
			const previous = readValue(url.search, key, defaultValue, parse);
			const resolved =
				typeof next === "function"
					? (next as (previous: T) => T)(previous)
					: next;
			const text = serialize(resolved);
			const nextRaw = text === serialize(defaultValue) ? null : text;
			if (url.searchParams.get(key) === nextRaw) return;
			if (nextRaw === null) url.searchParams.delete(key);
			else url.searchParams.set(key, nextRaw);
			const write =
				history === "push"
					? window.history.pushState
					: window.history.replaceState;
			write.call(window.history, window.history.state, "", url);
			notifyAll();
		},
		[key, defaultValue, parse, serialize, history],
	);

	return [value, setValue];
}
