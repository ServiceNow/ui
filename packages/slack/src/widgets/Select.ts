import type { Tester } from "@servicenow/core-components";
import {
	displayStringOf,
	hasOptions,
	hintOf,
	isEditable,
	labelOf,
	optionsOf,
} from "@servicenow/core-components";
import type { KnownBlock } from "@slack/types";
import type { SlackActionValue, SlackWidget } from "../widget-types";
import { plainText } from "./shared";

export const selectTester: Tester = (schema) =>
	hasOptions(schema) ? 5 : false;

export const selectWidget: SlackWidget = {
	render(ctx) {
		// Slack's static_select rejects a zero-length option value, but a
		// "-- None --"-style placeholder with an empty const is common in
		// ServiceNow choice lists. Drop it — the field is simply left
		// unselected instead, which means the same thing.
		const options = optionsOf(ctx.schema).filter((o) => o.value !== "");

		if (!isEditable(ctx)) {
			const display = displayStringOf(ctx);
			return {
				type: "section",
				block_id: ctx.blockId,
				text: { type: "mrkdwn", text: `*${labelOf(ctx)}*\n${display || "—"}` },
			} satisfies KnownBlock;
		}

		const hint = hintOf(ctx);
		const currentValue = ctx.value == null ? "" : String(ctx.value);
		const selected = options.find((o) => o.value === currentValue);

		return {
			type: "input",
			block_id: ctx.blockId,
			optional: !ctx.required,
			label: plainText(labelOf(ctx)),
			hint: hint ? plainText(hint) : undefined,
			element: {
				type: "static_select",
				action_id: ctx.actionId,
				options: options.map((o) => ({
					text: plainText(o.label),
					value: o.value,
				})),
				initial_option: selected
					? { text: plainText(selected.label), value: selected.value }
					: undefined,
			},
		} satisfies KnownBlock;
	},

	parseAction(_ctx, raw: SlackActionValue) {
		return raw.selected_option?.value;
	},
};
