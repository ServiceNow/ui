/**
 * In-process registry mapping a `formId` to the schema/UI/callback that
 * produced it. `view.private_metadata` carries a `formId`, not the schema
 * itself (see `private-metadata.ts`), so every process that can receive a
 * Slack interaction payload must register the same forms deterministically
 * at boot — not per-request — or a `view_submission` routed to a process
 * that never registered that `formId` will fail to resolve.
 */

import type { UISchema } from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";

export type SlackFormSubmitArgs = {
	values: Record<string, unknown>;
	meta?: Record<string, unknown>;
};

export type SlackFormDefinition = {
	schema: JSONSchema7;
	ui?: UISchema;
	title: string;
	submitLabel?: string;
	callbackId?: string;
	onSubmit?: (args: SlackFormSubmitArgs) => void | Promise<void>;
};

/**
 * Shared Slack `callback_id` for every modal built by `buildSchemaView`,
 * unless a form overrides it. `registerNowSchemaForm` registers exactly one
 * `app.view(DEFAULT_CALLBACK_ID, ...)` listener that handles submissions for
 * every registered form (the form itself is identified via `formId` inside
 * `private_metadata`, not via `callback_id`).
 */
export const DEFAULT_CALLBACK_ID = "servicenow_schema_form";

const forms = new Map<string, SlackFormDefinition>();

export function registerSlackForm(
	formId: string,
	definition: SlackFormDefinition,
): void {
	forms.set(formId, definition);
}

export function getSlackForm(formId: string): SlackFormDefinition {
	const def = forms.get(formId);
	if (!def) {
		throw new Error(
			`[slack-components] No form registered for formId "${formId}". ` +
				"Call registerSlackForm(formId, ...) at process boot before " +
				"opening or submitting this form.",
		);
	}
	return def;
}

export function clearSlackForms(): void {
	forms.clear();
}
