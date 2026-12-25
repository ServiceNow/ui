import {
	isDisabled,
	isEditable,
	isInvalid,
	isReadOnly,
	optionsOf,
} from "@servicenow/ui-sdk";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { RadioGroup, RadioGroupItem } from "../components/unstyled/RadioGroup";
import { ReadOnlyValue } from "../components/unstyled/ReadOnlyValue";
import type { ReactWidget } from "../widget-types";

export const radioWidget: ReactWidget = (ctx) => <RadioField ctx={ctx} />;

function RadioField({ ctx }: { ctx: Parameters<ReactWidget>[0] }) {
	const currentValue = ctx.value == null ? "" : String(ctx.value);
	const options = optionsOf(ctx.schema);
	const readOnly = isReadOnly(ctx);
	const disabled = isDisabled(ctx);
	const showRequired = !!ctx.required && isEditable(ctx);

	return (
		<FieldWrapper ctx={ctx} modifier="radio" labelTag="legend">
			{readOnly ? (
				// A radio group has no native read-only state; degrade to the
				// selected option's label as plain, copyable text.
				<ReadOnlyValue
					value={
						options.find((opt) => opt.value === currentValue)?.label ??
						currentValue
					}
					name={ctx.name}
				/>
			) : (
				<RadioGroup
					name={ctx.name}
					value={currentValue}
					onValueChange={(v) => ctx.setValue(v)}
					required={ctx.required || undefined}
					aria-required={showRequired || undefined}
					aria-invalid={isInvalid(ctx) || undefined}
					disabled={disabled || undefined}
				>
					{options
						.filter((opt) => opt.value !== "")
						.map((opt) => (
							<RadioGroupItem
								key={opt.value}
								value={opt.value}
								label={opt.label}
							/>
						))}
				</RadioGroup>
			)}
		</FieldWrapper>
	);
}
