/**
 * Context plumbing for a form's dirty state — split out of
 * {@link FormActionsContext} so a consumer that only cares about unsaved
 * changes (e.g. a "Back" button) doesn't need to reach for an action-bar API
 * to get it.
 *
 * Mirrors {@link FormActionsContext}'s two-context "publish to nearest
 * provider" shape for the same reason: a consumer of `useFormDirty()` is
 * often a sibling of <NowForm> (e.g. in an app header), not a
 * descendant, so it can't read descendant context directly. Wrap the region
 * (header + form) in a <NowFormDirtyProvider> — separate from
 * <NowFormActionsProvider>, since a consumer that only wants dirty state
 * shouldn't have to pull in the action-bar provider to get it:
 *
 *     <NowFormDirtyProvider>
 *       <header><BackButton /></header>
 *       <NowForm table="incident" hideActions />
 *     </NowFormDirtyProvider>
 *
 *     function BackButton() {
 *       const { isDirty } = useFormDirty() ?? {}
 *       // ...
 *     }
 *
 * Wrap with both <NowFormActionsProvider> and <NowFormDirtyProvider> (either
 * nesting order) to get an external action bar and an external dirty-state
 * reader for the same form.
 */

import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

/** Whether the nearest form's values differ from its baseline. */
export type FormDirtyValue = {
	/**
	 * Whether any field differs from the record as loaded (table mode) or as
	 * last successfully submitted (schema mode). Read this to gate navigation
	 * — e.g. confirm before running a router transition, or before calling a
	 * consumer's own `onCancel`.
	 */
	isDirty: boolean;
	/** Names of the fields that differ from the baseline. */
	dirtyFields: string[];
};

/** Current form dirty state for descendant/registered consumers. */
export const FormDirtyContext = createContext<FormDirtyValue | null>(null);

type FormDirtyRegistry = {
	register: (value: FormDirtyValue | null) => void;
};

/** Publish channel: a form registers its dirty state into the nearest provider. */
export const FormDirtyRegistryContext = createContext<FormDirtyRegistry | null>(
	null,
);

/**
 * Read the nearest form's dirty state. Returns `null` when there's no form
 * bound (outside any provider, or before the form has mounted/loaded).
 */
export function useFormDirty(): FormDirtyValue | null {
	return useContext(FormDirtyContext);
}

/** Internal: the register callback for the nearest provider (used by the form). */
export function useFormDirtyRegistry(): FormDirtyRegistry | null {
	return useContext(FormDirtyRegistryContext);
}

/**
 * Scopes a form and any external dirty-state readers that target it. Wrap
 * the region (e.g. header + form). The <NowForm> inside registers its
 * dirty state here; `useFormDirty()` inside reads it. "Nearest form" = the
 * form registered with the nearest provider, so nested providers pair
 * naturally.
 */
export function NowFormDirtyProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [value, setValue] = useState<FormDirtyValue | null>(null);
	const register = useCallback(
		(next: FormDirtyValue | null) => setValue(next),
		[],
	);
	const registry = useMemo<FormDirtyRegistry>(() => ({ register }), [register]);

	return (
		<FormDirtyRegistryContext.Provider value={registry}>
			<FormDirtyContext.Provider value={value}>
				{children}
			</FormDirtyContext.Provider>
		</FormDirtyRegistryContext.Provider>
	);
}
