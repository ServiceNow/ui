import {
	optionIndexOf,
	optionsOf,
	schemaValueOf,
	valueString,
} from "@servicenow/ui-sdk";
import { Text } from "ink";
import type { JSONSchema7 } from "json-schema";
import { FieldWrapper } from "../components/FieldWrapper";
import type { InkWidget } from "../widget-types";
import { editable } from "./shared";

export const selectWidget: InkWidget = {
	focusable: editable,
	handleInput(ctx, input, key) {
		if (!editable(ctx)) return;
		const options = optionsOf(ctx.schema as JSONSchema7);
		if (options.length === 0) return;
		let i = optionIndexOf(options, ctx.value);
		if (i < 0) i = 0;
		if (key.rightArrow || key.downArrow || input === " ")
			i = (i + 1) % options.length;
		else if (key.leftArrow || key.upArrow)
			i = (i - 1 + options.length) % options.length;
		else return;
		ctx.setValue(schemaValueOf(ctx.schema as JSONSchema7, options[i].value));
	},
	render(ctx, { focused, active }) {
		const options = optionsOf(ctx.schema as JSONSchema7);
		const i = optionIndexOf(options, ctx.value);
		const v = valueString(ctx.value);
		const label = i >= 0 ? options[i].label : v ? `${v} (unmapped)` : "—";
		const caret = active ? "green" : focused ? "cyan" : undefined;
		return (
			<FieldWrapper ctx={ctx} focused={focused} active={active}>
				<Text>
					<Text color={caret}>‹ </Text>
					{label}
					<Text color={caret}> ›</Text>
					{options.length ? (
						<Text
							dimColor
						>{`  (${Math.max(i, 0) + 1}/${options.length})`}</Text>
					) : null}
				</Text>
			</FieldWrapper>
		);
	},
};
