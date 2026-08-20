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
 * (header + form) in a <NowFormProvider> — see `./NowFormProvider`, which
 * sets up this pair alongside the action-bar one, so one wrapper covers both:
 *
 *     <NowFormProvider>
 *       <header><BackButton /></header>
 *       <NowForm table="incident" hideActions />
 *     </NowFormProvider>
 *
 *     function BackButton() {
 *       const { isDirty } = useFormDirty() ?? {}
 *       // ...
 *     }
 */

import { createContext, useContext } from "react";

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

export type FormDirtyRegistry = {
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
