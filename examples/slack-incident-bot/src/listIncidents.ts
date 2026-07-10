/**
 * Builds the Block Kit blocks for the `/incidents` response: a header, one
 * section per open incident (with a per-row edit button), and a footer
 * actions row with "New Incident" and "Refresh" buttons.
 */

import { loadGlideList } from "@servicenow/core-components";
import type { KnownBlock } from "@slack/types";

export const OPEN_NEW_INCIDENT_ACTION_ID = "open_new_incident_modal";
export const OPEN_EDIT_INCIDENT_ACTION_ID = "open_edit_incident_modal";
export const REFRESH_INCIDENT_LIST_ACTION_ID = "refresh_incident_list";

export async function buildIncidentListBlocks(): Promise<KnownBlock[]> {
	const { records } = await loadGlideList("incident", {
		fields: ["number", "short_description", "priority"],
		query: "active=true",
		orderBy: "sys_updated_on",
		orderDir: "desc",
		limit: 10,
	});

	const blocks: KnownBlock[] = [
		{ type: "header", text: { type: "plain_text", text: "Open Incidents" } },
	];

	if (records.length === 0) {
		blocks.push({
			type: "section",
			text: { type: "mrkdwn", text: "No active incidents. :tada:" },
		});
	} else {
		for (const record of records) {
			const number =
				record.fields.number.displayValue || record.fields.number.value;
			const shortDescription = record.fields.short_description.displayValue;
			const priority = record.fields.priority.displayValue;
			blocks.push({
				type: "section",
				text: {
					type: "mrkdwn",
					text: `*${number}* — ${shortDescription}${priority ? ` _(Priority: ${priority})_` : ""}`,
				},
				// Opens the incident in a schema-driven Slack modal (an "edit"
				// form rendering, mirroring the New Incident modal) rather than
				// a plain link out to the browser.
				accessory: {
					type: "button",
					action_id: OPEN_EDIT_INCIDENT_ACTION_ID,
					value: record.sysId,
					text: { type: "plain_text", text: "View / Edit" },
				},
			});
		}
	}

	blocks.push({ type: "divider" });
	blocks.push({
		type: "actions",
		elements: [
			{
				type: "button",
				action_id: OPEN_NEW_INCIDENT_ACTION_ID,
				style: "primary",
				text: { type: "plain_text", text: "➕ New Incident" },
			},
			{
				type: "button",
				action_id: REFRESH_INCIDENT_LIST_ACTION_ID,
				text: { type: "plain_text", text: "🔄 Refresh" },
			},
		],
	});

	return blocks;
}
