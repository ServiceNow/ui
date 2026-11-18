import { isDisabled, isReadOnly, placeholderOf } from "@servicenow/nui-core";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

export const dateWidget: ReactWidget = (ctx) => (
	<FieldWrapper ctx={ctx}>
		<Input
			type="date"
			name={ctx.name}
			value={(ctx.value as string | undefined) ?? ""}
			onChange={(e) => ctx.setValue(e.target.value || undefined)}
			required={ctx.required || undefined}
			readOnly={isReadOnly(ctx) || undefined}
			disabled={isDisabled(ctx) || undefined}
			placeholder={placeholderOf(ctx)}
		/>
	</FieldWrapper>
);
