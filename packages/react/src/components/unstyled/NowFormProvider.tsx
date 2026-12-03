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
 *       <NowForm table="incident" actions={{ hideActions: true }} />
 *     </NowFormProvider>
 *
 *     function BackButton() {
 *       const { isDirty } = useFormDirty() ?? {}
 *       // ...
 *     }
 *
 * Not needed for the form's own built-in footer, which reads the form's
 * contexts directly. Any other bar/reader needs this provider: <NowForm>
 * renders only <NowField> markers from its `children`, so there's no way to
 * place your own component inside the form.
 */

import type { ReactNode } from "react";
import type { FormMessagesService } from "../../hooks/useFormMessages";
import {
	FormActionsContext,
	FormActionsRegistryContext,
	type FormActionsValue,
} from "./FormActionsContext";
import {
	FormDirtyContext,
	FormDirtyRegistryContext,
	type FormDirtyValue,
} from "./FormDirtyContext";
import {
	FormMessagesContext,
	FormMessagesRegistryContext,
} from "./FormMessagesContext";
import { useRegistrySlot } from "./registeredContext";

export function NowFormProvider({ children }: { children: ReactNode }) {
	const actions = useRegistrySlot<FormActionsValue>();
	const dirty = useRegistrySlot<FormDirtyValue>();
	const messages = useRegistrySlot<FormMessagesService>();

	return (
		<FormActionsRegistryContext.Provider value={actions.registry}>
			<FormActionsContext.Provider value={actions.value}>
				<FormDirtyRegistryContext.Provider value={dirty.registry}>
					<FormDirtyContext.Provider value={dirty.value}>
						<FormMessagesRegistryContext.Provider value={messages.registry}>
							<FormMessagesContext.Provider value={messages.value}>
								{children}
							</FormMessagesContext.Provider>
						</FormMessagesRegistryContext.Provider>
					</FormDirtyContext.Provider>
				</FormDirtyRegistryContext.Provider>
			</FormActionsContext.Provider>
		</FormActionsRegistryContext.Provider>
	);
}
