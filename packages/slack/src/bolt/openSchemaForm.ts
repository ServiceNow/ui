/**
 * Open a registered schema form as a Slack modal via `views.open`.
 */

import type { App } from "@slack/bolt";
import { buildSchemaView } from "../view/buildSchemaView";

/** The Web API client shape Bolt hands listeners — derived from `App` so no
 * extra dependency on `@slack/web-api` is needed just for this type. */
type SlackClient = InstanceType<typeof App>["client"];

export type OpenSchemaFormOptions = {
	triggerId: string;
	formId: string;
	values?: Record<string, unknown>;
	meta?: Record<string, unknown>;
	/** See `BuildSchemaViewInput.displayValues`. */
	displayValues?: Record<string, string>;
	/** See `BuildSchemaViewInput.title`. */
	title?: string;
};

export async function openSchemaForm(
	client: SlackClient,
	{
		triggerId,
		formId,
		values = {},
		meta,
		displayValues,
		title,
	}: OpenSchemaFormOptions,
): Promise<void> {
	const view = buildSchemaView({ formId, values, meta, displayValues, title });
	await client.views.open({ trigger_id: triggerId, view });
}
