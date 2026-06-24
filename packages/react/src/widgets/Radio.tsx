import type { Tester } from "@servicenow/core-components";
import {
	hasOptions,
	hintOf,
	isDisabled,
	isReadOnly,
	labelOf,
	optionsOf,
} from "@servicenow/core-components";
import { extraHtmlAttrs, withHintTooltip } from "../components/FieldWrapper";
import { RadioGroup, RadioItem } from "../components/RadioGroup";
import { ReadOnlyValue } from "../components/ReadOnlyValue";
import type { ReactWidget } from "../widget-types";

export const radioTester: Tester = (schema, ui) => {
	if (!hasOptions(schema)) return false;
	return ui?.["ui:widget"] === "radio" ? 20 : false;
};

export const radioWidget: ReactWidget = (ctx) => {
	const hint = hintOf(ctx);
	const currentValue = ctx.value == null ? "" : String(ctx.value);
	const options = optionsOf(ctx.schema);
	const readOnly = isReadOnly(ctx);
	const disabled = isDisabled(ctx);
	const editable = !readOnly && !disabled;
	const showRequired = !!ctx.required && editable;
	const { extraClass, attrs } = extraHtmlAttrs(ctx.ui);
	const wrapperClass = `ui-form__field ui-form__field--radio${extraClass ? ` ${extraClass}` : ""}`;

	return withHintTooltip(
		hint,
		<fieldset
			className={wrapperClass}
			data-field={ctx.name}
			{...(attrs as Record<string, string | number | boolean | undefined>)}
		>
			<legend
				className={`ui-form__label${showRequired ? " ui-form__label--required" : ""}`}
			>
				{labelOf(ctx)}
				{showRequired && (
					<span className="ui-form__required-marker" aria-hidden="true">
						{" *"}
					</span>
				)}
			</legend>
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
					disabled={disabled || undefined}
				>
					{options
						.filter((opt) => opt.value !== "")
						.map((opt) => (
							<RadioItem key={opt.value} value={opt.value} label={opt.label} />
						))}
				</RadioGroup>
			)}
		</fieldset>,
	);
};
