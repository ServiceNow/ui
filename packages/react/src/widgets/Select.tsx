import type { Tester } from "@servicenow/core-components";
import {
	getDependentField,
	hasOptions,
	isDisabled,
	isInvalid,
	isReadOnly,
	placeholderOf,
} from "@servicenow/core-components";
import { useContext, useEffect } from "react";
import { FieldWrapper } from "../components/FieldWrapper";
import { FormContext } from "../components/FormContext";
import { ReadOnlyValue } from "../components/ReadOnlyValue";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../components/Select";
import { useDependentChoices } from "../hooks/useDependentChoices";
import type { ReactWidget } from "../widget-types";

// Radix Select reserves value="" for "no selection" and throws on an item with
// an empty value. ServiceNow choice lists routinely use the empty string for a
// real, displayable option ("-- None --", "System default", …), so we map it
// to/from this sentinel for Radix and translate back on change.
const EMPTY_VALUE = " ";
const toRadix = (v: string) => (v === "" ? EMPTY_VALUE : v);
const fromRadix = (v: string) => (v === EMPTY_VALUE ? "" : v);

export const selectTester: Tester = (schema) =>
	hasOptions(schema) ? 5 : false;

export const selectWidget: ReactWidget = (ctx) => <SelectField ctx={ctx} />;

function SelectField({ ctx }: { ctx: Parameters<ReactWidget>[0] }) {
	// Read the form context optionally — a standalone render (schema mode, tests)
	// has no provider, which correctly leaves the dependent-choices hook inert.
	const formCtx = useContext(FormContext);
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
	const matched = options.some((opt) => opt.value === currentValue);
	const showRequired = !!ctx.required && !isReadOnly(ctx) && !isDisabled(ctx);

	// A dropdown can't usefully be "read-only" (opening it invites a change), so
	// a read-only choice degrades to the selected option's label as plain text.
	// `disabled` is kept separate below: a disabled select stays a greyed,
	// inert <Select>.
	if (isReadOnly(ctx)) {
		const label =
			options.find((opt) => opt.value === currentValue)?.label ??
			ctx.displayValue ??
			currentValue;
		return (
			<FieldWrapper ctx={ctx}>
				<ReadOnlyValue value={label} name={ctx.name} />
			</FieldWrapper>
		);
	}

	return (
		<FieldWrapper ctx={ctx}>
			<Select
				name={ctx.name}
				// When the value matches an option (incl. the empty-string one),
				// bind via the sentinel map so its label shows. An unmatched
				// non-empty value binds directly (rendered as a fallback item
				// below); an unmatched empty value leaves the placeholder showing.
				value={matched ? toRadix(currentValue) : currentValue || undefined}
				onValueChange={(v) => {
					// Radix fires onValueChange("") on mount for a controlled value
					// (its items aren't registered while the popover is closed, so it
					// "resets"). Our items never use an empty Radix value — the empty
					// choice maps to EMPTY_VALUE — so a raw "" is always that spurious
					// reset and must be ignored, or it would wipe the field's value.
					if (v === "") return;
					ctx.setValue(fromRadix(v));
				}}
				required={ctx.required || undefined}
				disabled={isDisabled(ctx) || undefined}
			>
				<SelectTrigger
					aria-required={showRequired || undefined}
					aria-invalid={isInvalid(ctx) || undefined}
				>
					<SelectValue placeholder={placeholderOf(ctx)} />
				</SelectTrigger>
				<SelectContent>
					{/* Surface a value the schema's options don't cover so it's
					 * still visible/selected rather than silently blank. */}
					{!matched && currentValue && (
						<SelectItem
							value={currentValue}
						>{`${currentValue} (unmapped)`}</SelectItem>
					)}
					{options.map((opt) => (
						<SelectItem key={opt.value} value={toRadix(opt.value)}>
							{opt.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</FieldWrapper>
	);
}
