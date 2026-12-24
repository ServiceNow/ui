/**
 * Context plumbing for a form's message service, paired the same way as
 * {@link FormActionsContext} and {@link FormDirtyContext}: a `<NowFormActions>`
 * moved into an app header renders the `actionbar` placement from outside the form's
 * subtree, so the form publishes its service up to the nearest
 * `<NowFormProvider>` rather than only down.
 *
 * The service itself lives in `../../hooks/useFormMessages`.
 */

import type { FormMessagesService } from "../../hooks/useFormMessages";
import { createRegisteredContext, type Registry } from "./registeredContext";

const registered = createRegisteredContext<FormMessagesService>("FormMessages");

/** The nearest form's message service, for renderers and publishers. */
export const FormMessagesContext = registered.ValueContext;

export type FormMessagesRegistry = Registry<FormMessagesService>;

/** Publish channel: a form registers its service into the nearest provider. */
export const FormMessagesRegistryContext = registered.RegistryContext;

/**
 * Read the nearest form's message service. Returns `null` when there's no form
 * bound, which is why `<FormMessages>` renders nothing on its own.
 */
export const useFormMessagesService = registered.useValue;

/** Internal: the register callback for the nearest provider (used by the form). */
export const useFormMessagesRegistry = registered.useRegistry;
