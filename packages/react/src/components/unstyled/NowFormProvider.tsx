/**
 * Scopes a form and any external readers of its state — an action bar, a
 * dirty-state check — that live outside its subtree (e.g. an app header).
 *
 * A header is a sibling/ancestor of the form, so it can't read the form's
 * descendant context directly. Wrap the region (header + form) in a
 * <NowFormProvider>; <NowForm> inside registers both its action state
 * and its dirty state here, and `useFormActions()` / `useFormDirty()` inside
 * read them independently — one wrapper, two unrelated APIs underneath.
 * "Nearest form" = the form registered with the nearest provider, so nested
 * providers pair naturally.
 *
 *     <NowFormProvider>
 *       <header>
 *         <BackButton />
 *         <NowFormActions />
 *       </header>
 *       <NowForm table="incident" hideActions />
 *     </NowFormProvider>
 *
 *     function BackButton() {
 *       const { isDirty } = useFormDirty() ?? {}
 *       // ...
 *     }
 *
 * Not needed at all for a bar/reader rendered *inside* <NowForm> (its
 * own footer, or a component in its `children`) — it provides both contexts
 * to its own descendants regardless of whether this wraps it.
 */

import type { ReactNode } from "react";
import { useCallback, useMemo, useState } from "react";
import {
	FormActionsContext,
	type FormActionsRegistry,
	FormActionsRegistryContext,
	type FormActionsValue,
} from "./FormActionsContext";
import {
	FormDirtyContext,
	type FormDirtyRegistry,
	FormDirtyRegistryContext,
	type FormDirtyValue,
} from "./FormDirtyContext";

export function NowFormProvider({ children }: { children: ReactNode }) {
	const [actionsValue, setActionsValue] = useState<FormActionsValue | null>(
		null,
	);
	const registerActions = useCallback(
		(next: FormActionsValue | null) => setActionsValue(next),
		[],
	);
	const actionsRegistry = useMemo<FormActionsRegistry>(
		() => ({ register: registerActions }),
		[registerActions],
	);

	const [dirtyValue, setDirtyValue] = useState<FormDirtyValue | null>(null);
	const registerDirty = useCallback(
		(next: FormDirtyValue | null) => setDirtyValue(next),
		[],
	);
	const dirtyRegistry = useMemo<FormDirtyRegistry>(
		() => ({ register: registerDirty }),
		[registerDirty],
	);

	return (
		<FormActionsRegistryContext.Provider value={actionsRegistry}>
			<FormActionsContext.Provider value={actionsValue}>
				<FormDirtyRegistryContext.Provider value={dirtyRegistry}>
					<FormDirtyContext.Provider value={dirtyValue}>
						{children}
					</FormDirtyContext.Provider>
				</FormDirtyRegistryContext.Provider>
			</FormActionsContext.Provider>
		</FormActionsRegistryContext.Provider>
	);
}
