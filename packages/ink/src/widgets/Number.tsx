import { parseNumberInput, placeholderOf } from "@servicenow/ui-sdk";
import TextInput from "ink-text-input";
import { FieldWrapper } from "../components/FieldWrapper";
import type { InkWidget } from "../widget-types";
import { editable, valueString } from "./shared";

export const numberWidget: InkWidget = {
	focusable: editable,
	render(ctx, { focused, active }) {
		return (
			<FieldWrapper ctx={ctx} focused={focused} active={active}>
				<TextInput
					value={valueString(ctx)}
					// Keep a clean number in the data, but tolerate mid-entry text (`-`, `1e`).
					onChange={(v) =>
						ctx.setValue(parseNumberInput(v, undefined, { keepPartial: true }))
					}
					focus={active && editable(ctx)}
					showCursor={active}
					placeholder={placeholderOf(ctx) || "0"}
				/>
			</FieldWrapper>
		);
	},
};
