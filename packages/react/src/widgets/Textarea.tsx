import { isDisabled, isReadOnly, placeholderOf } from "@servicenow/nui-core";
import type { JSONSchema7 } from "json-schema";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Textarea } from "../components/unstyled/Textarea";
import type { ReactWidget } from "../widget-types";

export const textareaWidget: ReactWidget = (ctx) => {
	const s = ctx.schema as JSONSchema7;
	const opts = ctx.ui?.["ui:options"] as Record<string, unknown> | undefined;
	const rows = typeof opts?.rows === "number" ? opts.rows : 4;

	return (
		<FieldWrapper ctx={ctx}>
			<Textarea
				name={ctx.name}
				rows={rows}
				value={(ctx.value as string | undefined) ?? ""}
				onChange={(e) => ctx.setValue(e.target.value)}
				required={ctx.required || undefined}
				readOnly={isReadOnly(ctx) || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
				maxLength={typeof s.maxLength === "number" ? s.maxLength : undefined}
				minLength={typeof s.minLength === "number" ? s.minLength : undefined}
			/>
		</FieldWrapper>
	);
};
