/**
 * Handles a Slack `block_actions` interaction for a schema-form field. Only
 * fires for widgets that opt in via `dispatchesAction` (none in the default
 * catalog yet — this exists for future dependent-field re-render support).
 *
 * Rebuilds the view from the updated value and pushes it back with
 * `views.update`, using the view's `hash` to guard against clobbering a
 * concurrent edit.
 */

import { walkSchema } from "@servicenow/core-components";
import type {
	AllMiddlewareArgs,
	BlockAction,
	SlackActionMiddlewareArgs,
} from "@slack/bolt";
import { getSlackForm } from "../form-registry";
import { decodePrivateMetadata } from "../private-metadata";
import { dispatchWidget } from "../registry";
import { buildSchemaView } from "../view/buildSchemaView";
import { fieldNameFromBlockId } from "../view/field-ids";
import type { SlackWidgetContext } from "../widget-types";

export async function handleBlockAction({
	ack,
	body,
	client,
}: SlackActionMiddlewareArgs<BlockAction> & AllMiddlewareArgs): Promise<void> {
	await ack();

	const view = body.view;
	if (!view) return;

	const action = body.actions[0];
	if (!action) return;

	const { formId, values, meta } = decodePrivateMetadata(view.private_metadata);
	const def = getSlackForm(formId);
	const fieldName = fieldNameFromBlockId(action.block_id);
	const field = walkSchema(def.schema, def.ui).find(
		(f) => f.name === fieldName,
	);
	if (!field) return;

	const widget = dispatchWidget(field.schema, field.ui);
	if (!widget.parseAction) return;

	const nextValues: Record<string, unknown> = { ...values };
	const ctx: SlackWidgetContext = {
		name: field.name,
		schema: field.schema,
		ui: field.ui,
		value: nextValues[field.name],
		required: field.required,
		setValue: (value) => {
			nextValues[field.name] = value;
		},
		blockId: action.block_id,
		actionId: action.action_id,
	};
	nextValues[field.name] = widget.parseAction(ctx, action);

	const nextView = buildSchemaView({ formId, values: nextValues, meta });
	await client.views.update({
		view_id: view.id,
		hash: view.hash,
		view: nextView,
	});
}
