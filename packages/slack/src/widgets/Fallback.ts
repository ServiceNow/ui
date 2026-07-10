import { displayStringOf, labelOf } from "@servicenow/core-components";
import type { KnownBlock } from "@slack/types";
import type { SlackWidget } from "../widget-types";

/** Read-only display for schemas no other widget claimed. Non-interactive. */
export const fallbackWidget: SlackWidget = {
	render(ctx) {
		const display = displayStringOf(ctx);
		return {
			type: "section",
			block_id: ctx.blockId,
			text: { type: "mrkdwn", text: `*${labelOf(ctx)}*\n${display || "—"}` },
		} satisfies KnownBlock;
	},
};
