/**
 * Handles a Slack `view_submission` interaction: decode `private_metadata`,
 * re-walk the form's schema, parse each field's new value out of
 * `view.state.values`, validate, and either report errors back to the modal
 * or hand the final values to the form's `onSubmit` callback.
 */

import { walkSchema } from "@servicenow/core-components";
import type { SlackViewMiddlewareArgs, ViewSubmitAction } from "@slack/bolt";
import { getSlackForm } from "../form-registry";
import { decodePrivateMetadata } from "../private-metadata";
import { dispatchWidget } from "../registry";
import { blockIdFor } from "../view/field-ids";
import type { SlackWidgetContext } from "../widget-types";

export async function handleViewSubmission({
	ack,
	view,
}: SlackViewMiddlewareArgs<ViewSubmitAction>): Promise<void> {
	const { formId, values, meta } = decodePrivateMetadata(view.private_metadata);
	const def = getSlackForm(formId);
	const fields = walkSchema(def.schema, def.ui);

	const nextValues: Record<string, unknown> = { ...values };
	const errors: Record<string, string> = {};

	for (const field of fields) {
		const widget = dispatchWidget(field.schema, field.ui);
		const blockId = blockIdFor(field.name);
		const raw = view.state.values[blockId]?.[blockId];
		if (!widget.parseAction || !raw) continue;

		const ctx: SlackWidgetContext = {
			name: field.name,
			schema: field.schema,
			ui: field.ui,
			value: nextValues[field.name],
			required: field.required,
			setValue: (value) => {
				nextValues[field.name] = value;
			},
			blockId,
			actionId: blockId,
		};

		const newValue = widget.parseAction(ctx, raw);
		nextValues[field.name] = newValue;

		const error = widget.validate?.(ctx, newValue);
		if (error) errors[blockId] = error;
	}

	if (Object.keys(errors).length > 0) {
		await ack({ response_action: "errors", errors });
		return;
	}

	await ack();
	await def.onSubmit?.({ values: nextValues, meta });
}
