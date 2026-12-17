import { inputTextOf, placeholderOf } from "@servicenow/ui-sdk";
import TextInput from "ink-text-input";
import { FieldWrapper } from "../components/FieldWrapper";
import type { InkWidget } from "../widget-types";
import { editable } from "./shared";

export const stringWidget: InkWidget = {
	focusable: editable,
	render(ctx, { focused, active }) {
		return (
			<FieldWrapper ctx={ctx} focused={focused} active={active}>
				<TextInput
					value={inputTextOf(ctx)}
					onChange={(v) => ctx.setValue(v)}
					focus={active && editable(ctx)}
					showCursor={active}
					placeholder={placeholderOf(ctx) || ""}
				/>
			</FieldWrapper>
		);
	},
};
