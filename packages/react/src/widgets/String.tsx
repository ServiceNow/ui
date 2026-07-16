import type { Tester } from "@servicenow/core-components";
import {
	isDisabled,
	isInvalid,
	isReadOnly,
	placeholderOf,
} from "@servicenow/core-components";
import type { JSONSchema7 } from "json-schema";
import { FieldWrapper } from "../components/FieldWrapper";
import { Input } from "../components/Input";
import type { ReactWidget } from "../widget-types";

export const stringTester: Tester = (schema) =>
	schema?.type === "string" ? 1 : false;

export const stringWidget: ReactWidget = (ctx) => {
	const s = ctx.schema as JSONSchema7;
	return (
		<FieldWrapper ctx={ctx}>
			<Input
				name={ctx.name}
				invalid={isInvalid(ctx)}
				value={(ctx.value as string | undefined) ?? ""}
				onChange={(e) => ctx.setValue(e.target.value)}
				required={ctx.required || undefined}
				readOnly={isReadOnly(ctx) || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
				maxLength={typeof s.maxLength === "number" ? s.maxLength : undefined}
				minLength={typeof s.minLength === "number" ? s.minLength : undefined}
				pattern={typeof s.pattern === "string" ? s.pattern : undefined}
			/>
		</FieldWrapper>
	);
};
