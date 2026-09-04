import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

export type Registry<T> = {
	register: (value: T | null) => void;
};

/** A context for a value, plus a registry context to publish it into. */
export function createRegisteredContext<T>() {
	const ValueContext = createContext<T | null>(null);
	const RegistryContext = createContext<Registry<T> | null>(null);
	return {
		ValueContext,
		RegistryContext,
		useValue: () => useContext(ValueContext),
		useRegistry: () => useContext(RegistryContext),
	};
}

/** `<NowFormProvider>`'s half: the current value plus the registry to publish it. */
export function useRegistrySlot<T>(): {
	value: T | null;
	registry: Registry<T>;
} {
	const [value, setValue] = useState<T | null>(null);
	const register = useCallback((next: T | null) => setValue(next), []);
	const registry = useMemo<Registry<T>>(() => ({ register }), [register]);
	return { value, registry };
}
