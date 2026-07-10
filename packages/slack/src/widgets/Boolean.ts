import type { Tester } from "@servicenow/core-components";
import { hintOf, isEditable, labelOf } from "@servicenow/core-components";
import type { KnownBlock } from "@slack/types";
import type { SlackActionValue, SlackWidget } from "../widget-types";
import { plainText } from "./shared";

export const booleanTester: Tester = (schema) =>
	schema?.type === "boolean" ? 5 : false;

const CHECKED_VALUE = "true";

export const booleanWidget: SlackWidget = {
	render(ctx) {
		const checked = ctx.value === true;

		if (!isEditable(ctx)) {
			return {
				type: "section",
				block_id: ctx.blockId,
				text: {
					type: "mrkdwn",
					text: `*${labelOf(ctx)}*\n${checked ? "Yes" : "No"}`,
				},
			} satisfies KnownBlock;
		}

		const option = {
			text: plainText(labelOf(ctx)),
			value: CHECKED_VALUE,
		};
		const hint = hintOf(ctx);

		return {
			type: "input",
			block_id: ctx.blockId,
			optional: !ctx.required,
			label: plainText(labelOf(ctx)),
			hint: hint ? plainText(hint) : undefined,
			element: {
				type: "checkboxes",
				action_id: ctx.actionId,
				options: [option],
				initial_options: checked ? [option] : [],
			},
		} satisfies KnownBlock;
	},

	parseAction(_ctx, raw: SlackActionValue) {
		return (
			Array.isArray(raw.selected_options) && raw.selected_options.length > 0
		);
	},
};
