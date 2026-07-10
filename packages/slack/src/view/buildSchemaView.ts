/**
 * Build a Slack modal `View` from a registered form's schema/UI and a set of
 * current values — the Slack equivalent of `NowSchemaForm`'s render pass:
 * walk the schema, dispatch a widget per field, and collect the blocks.
 */

import { walkSchema } from "@servicenow/core-components";
import type { ModalView } from "@slack/types";
import { DEFAULT_CALLBACK_ID, getSlackForm } from "../form-registry";
import { encodePrivateMetadata } from "../private-metadata";
import { dispatchWidget } from "../registry";
import type { SlackWidgetContext } from "../widget-types";
import { blockIdFor } from "./field-ids";

/** Slack hard-caps a modal's title at 24 characters. */
const TITLE_MAX_LENGTH = 24;

function truncateTitle(text: string): string {
	return text.length > TITLE_MAX_LENGTH
		? `${text.slice(0, TITLE_MAX_LENGTH - 1)}…`
		: text;
}

export type BuildSchemaViewInput = {
	formId: string;
	values: Record<string, unknown>;
	meta?: Record<string, unknown>;
	/**
	 * Per-field human-readable labels (e.g. a reference field's display name,
	 * a formatted date) for this render only — read-only/display-mode widgets
	 * prefer `ctx.displayValue` over the raw value via core's
	 * `displayStringOf`. Not persisted into `private_metadata`: it's supplied
	 * fresh at render time (typically from `loadGlideForm`'s `displayValues`),
	 * not round-tripped through the interaction payload, so a later re-render
	 * off `private_metadata` alone (e.g. a live `block_actions` update) falls
	 * back to the raw value for these fields.
	 */
	displayValues?: Record<string, string>;
	/**
	 * Override the registered form's title for this render only (e.g. include
	 * a record's number/name) — truncated to Slack's 24-character modal title
	 * limit. Defaults to the form's registered `title`.
	 */
	title?: string;
};

export function buildSchemaView(input: BuildSchemaViewInput): ModalView {
	const def = getSlackForm(input.formId);
	const fields = walkSchema(def.schema, def.ui);
	const values = input.values;

	const blocks = fields.map((field) => {
		const widget = dispatchWidget(field.schema, field.ui);
		const blockId = blockIdFor(field.name);
		const ctx: SlackWidgetContext = {
			name: field.name,
			schema: field.schema,
			ui: field.ui,
			value: values[field.name],
			displayValue: input.displayValues?.[field.name],
			required: field.required,
			setValue: (value) => {
				values[field.name] = value;
			},
			blockId,
			actionId: blockId,
		};
		return widget.render(ctx);
	});

	return {
		type: "modal",
		callback_id: def.callbackId ?? DEFAULT_CALLBACK_ID,
		title: {
			type: "plain_text",
			text: truncateTitle(input.title ?? def.title),
		},
		submit: { type: "plain_text", text: def.submitLabel ?? "Submit" },
		close: { type: "plain_text", text: "Cancel" },
		private_metadata: encodePrivateMetadata({
			formId: input.formId,
			values: input.values,
			meta: input.meta,
		}),
		blocks,
	};
}
