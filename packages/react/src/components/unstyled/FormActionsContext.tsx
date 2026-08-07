/**
 * Context plumbing that lets a form's action bar be rendered *outside* the
 * <NowForm> subtree — e.g. in an app header/toolbar.
 *
 * The problem: a header is a sibling/ancestor of the form, so it can't read the
 * form's descendant context, and the HTML `form=` attribute only helps submit
 * buttons (not Delete/platform actions, which need JS handlers). The fix: wrap
 * the region (header + form) in a <NowFormActionsProvider>. The form registers
 * its live action state into the nearest provider; any <NowFormActions> under
 * that provider renders the *nearest form's* actions and shares its run state.
 *
 *     <NowFormActionsProvider>
 *       <header><NowFormActions /></header>
 *       <NowForm table="incident" hideActions />
 *     </NowFormActionsProvider>
 *
 * Two contexts:
 *   - {@link FormActionsContext} carries the current {@link FormActionsValue}
 *     (what <NowFormActions> reads). <NowForm> also provides this to its
 *     own descendants, so an in-form bar works with no provider at all.
 *   - {@link FormActionsRegistryContext} carries the `register` callback the
 *     form calls to publish its value up to the nearest provider.
 */

import type { GlideWriteError } from "@servicenow/core-components";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import type { FormAction, FormActionContext } from "./formActions";

/**
 * A form's live action state, shared by every action bar bound to that form
 * (footer + any external <NowFormActions>) so they stay a single source of
 * truth — pressing one disables the rest and surfaces the same errors.
 */
export type FormActionsValue = {
	/** The visible actions (already filtered by each action's `hidden`). */
	actions: FormAction[];
	/** Run a non-submit action (handles confirm + busy tracking). */
	runAction: (action: FormAction) => void | Promise<void>;
	/** Context passed to each action's `disabled` predicate. */
	actionCtx: FormActionContext;
	/** The primary submit is in flight. */
	submitting: boolean;
	/** Name of the non-submit action currently running, if any. */
	busyAction: string | null;
	/** Any action (submit or otherwise) is in flight. */
	busy: boolean;
	/**
	 * Why the last save failed. Render `submitError.message`; branch on
	 * `submitError.kind` (e.g. `'business-rule-abort'`) when the UI should react
	 * differently per cause.
	 */
	submitError: GlideWriteError | null;
	/**
	 * The server's raw failure text, populated only when the form was given
	 * `showServerDetail`. It names the business rule and its sys_id, so it's for
	 * developer and admin surfaces rather than end users.
	 */
	submitDetail?: string;
	actionError: string | null;
	/**
	 * The `<form id>`. A submit button rendered outside the `<form>` element
	 * (e.g. in a header) associates via `form={formId}` so it still submits.
	 */
	formId: string;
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

/** Current form action state for descendant/registered action bars. */
export const FormActionsContext = createContext<FormActionsValue | null>(null);

type FormActionsRegistry = {
	register: (value: FormActionsValue | null) => void;
};

/** Publish channel: a form registers its value into the nearest provider. */
export const FormActionsRegistryContext =
	createContext<FormActionsRegistry | null>(null);

/**
 * Read the nearest form's action state. Returns `null` when there's no form
 * bound (outside any provider, or before the form has mounted/loaded). Use to
 * build a custom action bar; most consumers render {@link NowFormActions}.
 */
export function useFormActions(): FormActionsValue | null {
	return useContext(FormActionsContext);
}

/** Internal: the register callback for the nearest provider (used by the form). */
export function useFormActionsRegistry(): FormActionsRegistry | null {
	return useContext(FormActionsRegistryContext);
}

/**
 * Scopes a form and any external action bars that target it. Wrap the region
 * (e.g. header + form). The <NowForm> inside registers its actions here;
 * <NowFormActions> inside reads them. "Nearest form" = the form registered with
 * the nearest provider, so nested providers pair naturally.
 */
export function NowFormActionsProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [value, setValue] = useState<FormActionsValue | null>(null);
	const register = useCallback(
		(next: FormActionsValue | null) => setValue(next),
		[],
	);
	const registry = useMemo<FormActionsRegistry>(
		() => ({ register }),
		[register],
	);

	return (
		<FormActionsRegistryContext.Provider value={registry}>
			<FormActionsContext.Provider value={value}>
				{children}
			</FormActionsContext.Provider>
		</FormActionsRegistryContext.Provider>
	);
}
