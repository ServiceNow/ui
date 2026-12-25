import { type Context, createContext } from "react";

// Each built entry bundles its own copy of every module, so shared state lives on `globalThis`.
export function shared<T>(name: string, create: () => T): T {
	const key = Symbol.for(`@servicenow/ui-react/${name}`);
	const registry = globalThis as { [key: symbol]: unknown };
	registry[key] ??= create();
	return registry[key] as T;
}

export function sharedContext<T>(name: string, defaultValue: T): Context<T> {
	return shared(name, () => createContext(defaultValue));
}
