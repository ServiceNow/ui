import type { Tester } from "@servicenow/core-components";
import { placeholderOf } from "@servicenow/core-components";
import TextInput from "ink-text-input";
import { FieldWrapper } from "../components/FieldWrapper";
import type { InkWidget } from "../widget-types";
import { editable, valueString } from "./shared";

export const datetimeTester: Tester = (schema) =>
	schema?.format === "date-time" ? 10 : false;

export const datetimeWidget: InkWidget = {
	focusable: editable,
	render(ctx, { focused, active }) {
		return (
			<FieldWrapper ctx={ctx} focused={focused} active={active}>
				<TextInput
					value={valueString(ctx)}
					onChange={(v) => ctx.setValue(v)}
					focus={active && editable(ctx)}
					showCursor={active}
					placeholder={placeholderOf(ctx) || "YYYY-MM-DD HH:mm:ss"}
				/>
			</FieldWrapper>
		);
	},
};
