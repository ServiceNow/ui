/**
 * Scopes a form and any external readers of its state — an action bar, a
 * dirty-state check, a message renderer — that live outside its subtree
 * (e.g. an app header).
 *
 * A header is a sibling/ancestor of the form, so it can't read the form's
 * descendant context directly. Wrap the region (header + form) in a
 * <NowFormProvider>; <NowForm> inside registers its action state, its
 * dirty state and its message service here, and `useFormActions()` /
 * `useFormDirty()` / <FormMessages> inside read them independently —
 * one wrapper, three unrelated APIs underneath.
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
 * own footer, or a component in its `children`) — it provides all three
 * contexts to its own descendants regardless of whether this wraps it.
 */

import type { ReactNode } from "react";
import { useCallback, useMemo, useState } from "react";
import type { FormMessagesService } from "../../hooks/useFormMessages";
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
import {
	FormMessagesContext,
	type FormMessagesRegistry,
	FormMessagesRegistryContext,
} from "./FormMessagesContext";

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

	const [messagesValue, setMessagesValue] =
		useState<FormMessagesService | null>(null);
	const registerMessages = useCallback(
		(next: FormMessagesService | null) => setMessagesValue(next),
		[],
	);
	const messagesRegistry = useMemo<FormMessagesRegistry>(
		() => ({ register: registerMessages }),
		[registerMessages],
	);

	return (
		<FormActionsRegistryContext.Provider value={actionsRegistry}>
			<FormActionsContext.Provider value={actionsValue}>
				<FormDirtyRegistryContext.Provider value={dirtyRegistry}>
					<FormDirtyContext.Provider value={dirtyValue}>
						<FormMessagesRegistryContext.Provider value={messagesRegistry}>
							<FormMessagesContext.Provider value={messagesValue}>
								{children}
							</FormMessagesContext.Provider>
						</FormMessagesRegistryContext.Provider>
					</FormDirtyContext.Provider>
				</FormDirtyRegistryContext.Provider>
			</FormActionsContext.Provider>
		</FormActionsRegistryContext.Provider>
	);
}
