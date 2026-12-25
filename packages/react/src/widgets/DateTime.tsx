import { isDisabled, isReadOnly, placeholderOf } from "@servicenow/ui-sdk";
import { DatePicker } from "../components/unstyled/DatePicker";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import type { ReactWidget } from "../widget-types";

export const datetimeWidget: ReactWidget = (ctx) => (
	<FieldWrapper ctx={ctx}>
		<DatePicker
			withTime
			name={ctx.name}
			value={(ctx.value as string | undefined) ?? ""}
			onValueChange={ctx.setValue}
			required={ctx.required || undefined}
			readOnly={isReadOnly(ctx) || undefined}
			disabled={isDisabled(ctx) || undefined}
			placeholder={placeholderOf(ctx)}
		/>
	</FieldWrapper>
);
