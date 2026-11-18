import { isDisabled, isReadOnly, placeholderOf } from "@servicenow/nui-core";
import type { JSONSchema7 } from "json-schema";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

export const urlWidget: ReactWidget = (ctx) => {
	const s = ctx.schema as JSONSchema7;
	return (
		<FieldWrapper ctx={ctx}>
			<Input
				type="url"
				name={ctx.name}
				value={(ctx.value as string | undefined) ?? ""}
				onChange={(e) => ctx.setValue(e.target.value)}
				required={ctx.required || undefined}
				readOnly={isReadOnly(ctx) || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
				maxLength={typeof s.maxLength === "number" ? s.maxLength : undefined}
			/>
		</FieldWrapper>
	);
};
