/**
 * Context plumbing for a form's message service, paired the same way as
 * {@link FormActionsContext} and {@link FormDirtyContext}: a `<NowFormActions>`
 * moved into an app header renders the `actionbar` slot from outside the form's
 * subtree, so the form publishes its service up to the nearest
 * `<NowFormProvider>` rather than only down.
 *
 * The service itself lives in `../../hooks/useFormMessages`.
 */

import { createContext, useContext } from "react";
import type { FormMessagesService } from "../../hooks/useFormMessages";

/** The nearest form's message service, for renderers and publishers. */
export const FormMessagesContext = createContext<FormMessagesService | null>(
	null,
);

export type FormMessagesRegistry = {
	register: (service: FormMessagesService | null) => void;
};

/** Publish channel: a form registers its service into the nearest provider. */
export const FormMessagesRegistryContext =
	createContext<FormMessagesRegistry | null>(null);

/**
 * Read the nearest form's message service. Returns `null` when there's no form
 * bound, which is why `<FormMessages>` renders nothing on its own.
 */
export function useFormMessagesService(): FormMessagesService | null {
	return useContext(FormMessagesContext);
}

/** Internal: the register callback for the nearest provider (used by the form). */
export function useFormMessagesRegistry(): FormMessagesRegistry | null {
	return useContext(FormMessagesRegistryContext);
}
