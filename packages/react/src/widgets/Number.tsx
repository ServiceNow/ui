import {
	isDisabled,
	isReadOnly,
	numberConstraints,
	parseNumberInput,
	placeholderOf,
	valueString,
} from "@servicenow/ui-sdk";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { Input } from "../components/unstyled/Input";
import type { ReactWidget } from "../widget-types";

export const numberWidget: ReactWidget = (ctx) => {
	const { step, min, max } = numberConstraints(ctx.schema);

	return (
		<FieldWrapper ctx={ctx}>
			<Input
				type="number"
				name={ctx.name}
				value={valueString(ctx.value)}
				step={step}
				min={min}
				max={max}
				onChange={(e) =>
					ctx.setValue(parseNumberInput(e.target.value, ctx.schema))
				}
				required={ctx.required || undefined}
				readOnly={isReadOnly(ctx) || undefined}
				disabled={isDisabled(ctx) || undefined}
				placeholder={placeholderOf(ctx)}
			/>
		</FieldWrapper>
	);
};
