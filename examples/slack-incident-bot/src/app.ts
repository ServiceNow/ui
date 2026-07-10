/**
 * Slack bot demo of `@servicenow/slack-components`.
 *
 * `/incidents` posts the open incident list with a "New Incident" button and
 * a "View / Edit" accessory button per row; both open schema-driven modals
 * built by `buildSchemaView` — creating or editing the record respectively.
 * Submitting either posts a confirmation back via the interaction's
 * response_url.
 *
 * Runs in Socket Mode, so no public URL/ngrok tunnel is needed for local dev.
 * See ./README.md for the Slack app + now-sdk setup this expects.
 */

import { loadGlideForm } from "@servicenow/core-components";
import {
	openSchemaForm,
	registerNowSchemaForm,
} from "@servicenow/slack-components";
import type { BlockAction, ButtonAction } from "@slack/bolt";
import { App } from "@slack/bolt";
import { connect } from "./connect";
import {
	EDIT_INCIDENT_FORM_ID,
	INCIDENT_TABLE,
	NEW_INCIDENT_FORM_ID,
	registerIncidentForms,
} from "./incidentForm";
import {
	buildIncidentListBlocks,
	OPEN_EDIT_INCIDENT_ACTION_ID,
	OPEN_NEW_INCIDENT_ACTION_ID,
	REFRESH_INCIDENT_LIST_ACTION_ID,
} from "./listIncidents";

/** Replace an ephemeral slash-command response in place. `chat.update`
 * doesn't work on ephemeral messages — only the response_url captured off
 * the original interaction can replace them. */
async function replaceIncidentList(responseUrl: string): Promise<void> {
	const blocks = await buildIncidentListBlocks();
	await fetch(responseUrl, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			response_type: "ephemeral",
			replace_original: true,
			blocks,
			text: "Open incidents",
		}),
	});
}

function requireEnv(name: string): string {
	const value = process.env[name];
	if (!value) {
		throw new Error(
			`Missing required env var ${name}. See examples/slack-incident-bot/README.md.`,
		);
	}
	return value;
}

async function main() {
	const connection = await connect(process.env.SN_ALIAS);
	console.log(
		`Connected to ${connection.instanceUrl} (${connection.authType})`,
	);

	// Derives the schema from ServiceNow's incident form layout — see
	// incidentForm.ts — then registers both the create and edit forms from it.
	// SN_DEFAULT_CALLER_SYS_ID is optional — see incidentForm.ts's JSDoc.
	await registerIncidentForms(process.env.SN_DEFAULT_CALLER_SYS_ID);

	const app = new App({
		token: requireEnv("SLACK_BOT_TOKEN"),
		appToken: requireEnv("SLACK_APP_TOKEN"),
		socketMode: true,
	});

	// Wires the view_submission + block_actions listeners for every form
	// registered via registerSlackForm above.
	registerNowSchemaForm(app);

	app.command("/incidents", async ({ ack }) => {
		const blocks = await buildIncidentListBlocks();
		await ack({ response_type: "ephemeral", blocks, text: "Open incidents" });
	});

	app.action<BlockAction>(
		OPEN_NEW_INCIDENT_ACTION_ID,
		async ({ ack, body, client }) => {
			await ack();
			await openSchemaForm(client, {
				triggerId: body.trigger_id,
				formId: NEW_INCIDENT_FORM_ID,
				// Captured so incidentForm's onSubmit can post a confirmation back
				// to this interaction without needing a Slack client of its own.
				meta: { responseUrl: body.response_url },
			});
		},
	);

	app.action<BlockAction<ButtonAction>>(
		OPEN_EDIT_INCIDENT_ACTION_ID,
		async ({ ack, body, client }) => {
			await ack();
			const sysId = body.actions[0]?.value;
			if (!sysId) return;

			// Pre-fill the modal from the record's current values. displayValues
			// covers the read-only reference/date fields narrowSchema left in as
			// display-only (e.g. caller_id renders the caller's name instead of
			// their sys_id).
			const { data, displayValues } = await loadGlideForm(
				INCIDENT_TABLE,
				sysId,
			);
			await openSchemaForm(client, {
				triggerId: body.trigger_id,
				formId: EDIT_INCIDENT_FORM_ID,
				values: data,
				displayValues,
				// Slack truncates this to 24 characters for us if it's still too
				// long (see buildSchemaView's title override).
				title: data.number ? `Edit ${data.number}` : undefined,
				meta: {
					sysId,
					number: data.number,
					responseUrl: body.response_url,
				},
			});
		},
	);

	app.action<BlockAction>(
		REFRESH_INCIDENT_LIST_ACTION_ID,
		async ({ ack, body }) => {
			await ack();
			await replaceIncidentList(body.response_url);
		},
	);

	await app.start();
	console.log("⚡️ slack-incident-bot is running (Socket Mode)");
}

main().catch((err) => {
	console.error(err instanceof Error ? err.message : err);
	process.exit(1);
});
