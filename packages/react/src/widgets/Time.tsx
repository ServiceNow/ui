import { isDisabled, isReadOnly, placeholderOf } from "@servicenow/ui-sdk";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

export const timeWidget: ReactWidget = (ctx) => {
	// A time input can't show an RFC 3339 offset ("09:00:00Z").
	const raw = typeof ctx.value === "string" ? ctx.value : "";
	const display = raw.replace(/(Z|[+-]\d{2}:\d{2})$/i, "");

	return (
		<FieldWrapper ctx={ctx}>
			<Input
				type="time"
				name={ctx.name}
				value={display}
				step={1}
				onChange={(e) => ctx.setValue(e.target.value || undefined)}
				required={ctx.required || undefined}
				readOnly={isReadOnly(ctx) || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
			/>
		</FieldWrapper>
	);
};
