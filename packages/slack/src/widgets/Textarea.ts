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

export const textareaTester: Tester = (schema, ui) => {
	if (schema?.type !== "string") return false;
	if (ui?.["ui:widget"] === "textarea") return 20;
	// Long strings render as a textarea by default, unless another widget was
	// explicitly requested via ui:widget.
	if (
		!ui?.["ui:widget"] &&
		typeof schema.maxLength === "number" &&
		schema.maxLength > 255
	)
		return 20;
	return false;
};

export const textareaWidget: SlackWidget = {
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
				multiline: true,
				initial_value: value || undefined,
				placeholder: placeholder ? plainText(placeholder) : undefined,
			},
		} satisfies KnownBlock;
	},

	parseAction(_ctx, raw: SlackActionValue) {
		return raw.value ?? "";
	},
};
