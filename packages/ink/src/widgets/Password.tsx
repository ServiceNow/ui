import { placeholderOf, type WidgetContext } from "@servicenow/ui-sdk";
import TextInput from "ink-text-input";
import { FieldWrapper } from "../components/FieldWrapper";
import type { InkWidget } from "../widget-types";
import { editable, valueString } from "./shared";

function storedSecretMask(ctx: WidgetContext) {
	return ctx.value ? "" : ctx.displayValue || "";
}

export const passwordWidget: InkWidget = {
	focusable: editable,
	render(ctx, { focused, active }) {
		return (
			<FieldWrapper ctx={ctx} focused={focused} active={active}>
				<TextInput
					value={valueString(ctx)}
					onChange={(v) => ctx.setValue(v)}
					focus={active && editable(ctx)}
					showCursor={active}
					mask="•"
					placeholder={placeholderOf(ctx) || storedSecretMask(ctx)}
				/>
			</FieldWrapper>
		);
	},
};
