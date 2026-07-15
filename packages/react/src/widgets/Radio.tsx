import type { Tester } from "@servicenow/core-components";
import {
	getDependentField,
	hasOptions,
	hintOf,
	isDisabled,
	isInvalid,
	isReadOnly,
	labelOf,
} from "@servicenow/core-components";
import { useContext, useEffect } from "react";
import { extraHtmlAttrs, withHintTooltip } from "../components/FieldWrapper";
import { FormContext } from "../components/FormContext";
import { RadioGroup, RadioItem } from "../components/RadioGroup";
import { ReadOnlyValue } from "../components/ReadOnlyValue";
import { useDependentChoices } from "../hooks/useDependentChoices";
import type { ReactWidget } from "../widget-types";

export const radioTester: Tester = (schema, ui) => {
	if (!hasOptions(schema)) return false;
	return ui?.["ui:widget"] === "radio" ? 20 : false;
};

export const radioWidget: ReactWidget = (ctx) => <RadioField ctx={ctx} />;

function RadioField({ ctx }: { ctx: Parameters<ReactWidget>[0] }) {
	// Read the form context optionally — a standalone render (schema mode, tests)
	// has no provider, which correctly leaves the dependent-choices hook inert.
	const formCtx = useContext(FormContext);
	const hint = hintOf(ctx);
	const currentValue = ctx.value == null ? "" : String(ctx.value);
	// Dependent choice fields refresh their options when the controlling field
	// changes; for a plain choice field this returns the schema's static set.
	const { options } = useDependentChoices({
		schema: ctx.schema,
		field: ctx.name,
		value: currentValue,
		table: formCtx?.table,
		sysId: formCtx?.sysId,
		formData: formCtx?.data,
		onClear: () => ctx.setValue(""),
	});
	// Report the live, re-fetched list for dependent fields so validation
	// checks it instead of the schema's load-time static options.
	useEffect(() => {
		if (getDependentField(ctx.schema)) ctx.setOptions?.(options);
	}, [ctx.schema, ctx.setOptions, options]);
	const readOnly = isReadOnly(ctx);
	const disabled = isDisabled(ctx);
	const editable = !readOnly && !disabled;
	const showRequired = !!ctx.required && editable;
	const { extraClass, attrs } = extraHtmlAttrs(ctx.ui);
	const wrapperClass = `ds-form__field ds-form__field--radio${extraClass ? ` ${extraClass}` : ""}`;

	return withHintTooltip(
		hint,
		<fieldset
			className={wrapperClass}
			data-field={ctx.name}
			{...(attrs as Record<string, string | number | boolean | undefined>)}
		>
			<legend
				className={`ds-form__label${showRequired ? " ds-form__label--required" : ""}`}
			>
				{labelOf(ctx)}
				{showRequired && (
					<span className="ds-form__required-marker" aria-hidden="true">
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
					aria-invalid={isInvalid(ctx) || undefined}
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
}
