import type { Tester } from "@servicenow/core-components";
import {
	isDisabled,
	isInvalid,
	isReadOnly,
	placeholderOf,
} from "@servicenow/core-components";
import { FieldWrapper } from "../components/FieldWrapper";
import { Input } from "../components/Input";
import type { ReactWidget } from "../widget-types";

export const passwordTester: Tester = (schema, ui) =>
	schema?.type === "string" && ui?.["ui:widget"] === "password" ? 20 : false;

export const passwordWidget: ReactWidget = (ctx) => (
	<FieldWrapper ctx={ctx}>
		<Input
			type="password"
			name={ctx.name}
			invalid={isInvalid(ctx)}
			autoComplete="new-password"
			value={(ctx.value as string | undefined) ?? ""}
			onChange={(e) => ctx.setValue(e.target.value)}
			required={ctx.required || undefined}
			readOnly={isReadOnly(ctx) || undefined}
			disabled={isDisabled(ctx) || undefined}
			placeholder={placeholderOf(ctx)}
		/>
	</FieldWrapper>
);
