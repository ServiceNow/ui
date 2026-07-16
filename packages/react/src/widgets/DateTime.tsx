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

export const datetimeTester: Tester = (schema) =>
	schema?.type === "string" && schema?.format === "date-time" ? 10 : false;

export const datetimeWidget: ReactWidget = (ctx) => {
	// Native <input type="datetime-local"> wants "YYYY-MM-DDTHH:MM[:SS]".
	// If a Glide-shaped "YYYY-MM-DD HH:MM:SS" slips through, normalize the space.
	const raw = (ctx.value as string | undefined) ?? "";
	const display = raw.replace(" ", "T");

	return (
		<FieldWrapper ctx={ctx}>
			<Input
				type="datetime-local"
				name={ctx.name}
				invalid={isInvalid(ctx)}
				value={display}
				onChange={(e) => ctx.setValue(e.target.value || undefined)}
				required={ctx.required || undefined}
				readOnly={isReadOnly(ctx) || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
			/>
		</FieldWrapper>
	);
};
