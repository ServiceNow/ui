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

export const numberTester: Tester = (schema) =>
	schema?.type === "number" || schema?.type === "integer" ? 5 : false;

export const numberWidget: SlackWidget = {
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
		const { minimum, maximum } = ctx.schema;

		return {
			type: "input",
			block_id: ctx.blockId,
			optional: !ctx.required,
			label: plainText(labelOf(ctx)),
			hint: hint ? plainText(hint) : undefined,
			element: {
				type: "number_input",
				action_id: ctx.actionId,
				is_decimal_allowed: ctx.schema.type === "number",
				initial_value: value || undefined,
				min_value: minimum != null ? String(minimum) : undefined,
				max_value: maximum != null ? String(maximum) : undefined,
				placeholder: placeholder ? plainText(placeholder) : undefined,
			},
		} satisfies KnownBlock;
	},

	parseAction(_ctx, raw: SlackActionValue) {
		if (raw.value == null || raw.value === "") return undefined;
		const num = Number(raw.value);
		return Number.isFinite(num) ? num : raw.value;
	},
};
