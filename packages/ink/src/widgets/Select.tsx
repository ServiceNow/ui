import { type Option, optionsOf } from "@servicenow/nui-core";
import { Text } from "ink";
import type { JSONSchema7 } from "json-schema";
import { FieldWrapper } from "../components/FieldWrapper";
import type { InkWidget } from "../widget-types";
import { editable } from "./shared";

function indexOf(options: Option[], value: unknown): number {
	const v = value == null ? "" : String(value);
	return options.findIndex((o) => o.value === v);
}

/**
 * `optionsOf` stringifies option values; map a chosen option back to the
 * schema's own `enum`/`oneOf` value so numeric and boolean choices keep their
 * type. Values the schema doesn't list (e.g. live-fetched dependent choices)
 * pass through as strings.
 */
function schemaValueOf(schema: JSONSchema7, value: string): unknown {
	const values = Array.isArray(schema.oneOf)
		? schema.oneOf.map((entry) =>
				typeof entry === "object" && entry !== null ? entry.const : undefined,
			)
		: (schema.enum ?? []);
	const match = values.find(
		(candidate) => candidate != null && String(candidate) === value,
	);
	return match === undefined ? value : match;
}

export const selectWidget: InkWidget = {
	focusable: editable,
	handleInput(ctx, input, key) {
		if (!editable(ctx)) return;
		const options = optionsOf(ctx.schema as JSONSchema7);
		if (options.length === 0) return;
		let i = indexOf(options, ctx.value);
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
		const i = indexOf(options, ctx.value);
		const v = ctx.value == null ? "" : String(ctx.value);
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
