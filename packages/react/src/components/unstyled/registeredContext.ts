import { useCallback, useContext, useMemo, useState } from "react";
import { sharedContext } from "../../lib/shared";

export type Registry<T> = {
	register: (value: T | null) => void;
};

/** A context for a value, plus a registry context to publish it into. */
export function createRegisteredContext<T>(name: string) {
	const ValueContext = sharedContext<T | null>(name, null);
	const RegistryContext = sharedContext<Registry<T> | null>(
		`${name}Registry`,
		null,
	);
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
