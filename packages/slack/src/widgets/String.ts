import type { Tester } from "@servicenow/core-components";
import {
	displayStringOf,
	hintOf,
	isEditable,
	labelOf,
	placeholderOf,
} from "@servicenow/core-components";
import type { KnownBlock } from "@slack/types";
import type { SlackActionValue, SlackWidget } from "../widget-types";
import { plainText, valueString } from "./shared";

export const stringTester: Tester = (schema) =>
	schema?.type === "string" ? 1 : false;

export const stringWidget: SlackWidget = {
	render(ctx) {
		if (!isEditable(ctx)) {
			const display = displayStringOf(ctx);
			return {
				type: "section",
				block_id: ctx.blockId,
				text: { type: "mrkdwn", text: `*${labelOf(ctx)}*\n${display || "—"}` },
			} satisfies KnownBlock;
		}

		const hint = hintOf(ctx);
		const placeholder = placeholderOf(ctx);
		const value = valueString(ctx);

		return {
			type: "input",
			block_id: ctx.blockId,
			optional: !ctx.required,
			label: plainText(labelOf(ctx)),
			hint: hint ? plainText(hint) : undefined,
			element: {
				type: "plain_text_input",
				action_id: ctx.actionId,
				initial_value: value || undefined,
				placeholder: placeholder ? plainText(placeholder) : undefined,
			},
		} satisfies KnownBlock;
	},

	parseAction(_ctx, raw: SlackActionValue) {
		return raw.value ?? "";
	},
};
