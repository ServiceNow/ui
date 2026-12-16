import {
	isDisabled,
	isReadOnly,
	placeholderOf,
	type WidgetContext,
} from "@servicenow/ui-sdk";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

function storedSecretMask(ctx: WidgetContext): string | undefined {
	return ctx.value ? undefined : ctx.displayValue || undefined;
}

export const passwordWidget: ReactWidget = (ctx) => (
	<FieldWrapper ctx={ctx}>
		<Input
			type="password"
			name={ctx.name}
			autoComplete="new-password"
			value={(ctx.value as string | undefined) ?? ""}
			onChange={(e) => ctx.setValue(e.target.value)}
			required={ctx.required || undefined}
			readOnly={isReadOnly(ctx) || undefined}
			disabled={isDisabled(ctx) || undefined}
			placeholder={placeholderOf(ctx) ?? storedSecretMask(ctx)}
		/>
	</FieldWrapper>
);
