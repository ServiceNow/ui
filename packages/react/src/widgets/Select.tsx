import {
	isDisabled,
	isReadOnly,
	optionsOf,
	placeholderOf,
} from "@servicenow/ui-sdk";
import type { JSONSchema7 } from "json-schema";
import { FieldWrapper } from "../components/unstyled/FieldWrapper";
import { ReadOnlyValue } from "../components/unstyled/ReadOnlyValue";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../components/unstyled/Select";
import type { ReactWidget } from "../widget-types";

// Radix Select reserves value="" for "no selection" and throws on an item with
// an empty value. ServiceNow choice lists routinely use the empty string for a
// real, displayable option ("-- None --", "System default", …), so the widget
// maps it to this sentinel for Radix and back on change.
const EMPTY_VALUE = " ";
const toRadix = (v: string) => (v === "" ? EMPTY_VALUE : v);
const fromRadix = (v: string) => (v === EMPTY_VALUE ? "" : v);

/**
 * `optionsOf` stringifies option values; map a chosen option back to the
 * schema's own `enum`/`oneOf` value so numeric and boolean choices keep their
 * type. Values the schema doesn't list pass through as strings.
 */
function schemaValueOf(schema: JSONSchema7, value: string): unknown {
	const values = Array.isArray(schema.oneOf)
		? schema.oneOf.map((entry) =>
				typeof entry === "object" && entry !== null ? entry.const : undefined,
			)
		: (schema.enum ?? []);
	const match = values.find(
		(candidate) => candidate != null && String(candidate) === value,
	);
	return match === undefined ? value : match;
}

export const selectWidget: ReactWidget = (ctx) => <SelectField ctx={ctx} />;

function SelectField({ ctx }: { ctx: Parameters<ReactWidget>[0] }) {
	const currentValue = ctx.value == null ? "" : String(ctx.value);
	const options = optionsOf(ctx.schema);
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
				// below); an unmatched empty value is Radix's "no selection" and
				// shows the placeholder.
				value={matched ? toRadix(currentValue) : currentValue}
				onValueChange={(v) => {
					// Radix fires onValueChange("") on mount for a controlled value
					// (its items aren't registered while the popover is closed, so it
					// "resets"). This widget's items never use an empty Radix value — the empty
					// choice maps to EMPTY_VALUE — so a raw "" is always that spurious
					// reset and must be ignored, or it would wipe the field's value.
					if (v === "") return;
					ctx.setValue(schemaValueOf(ctx.schema, fromRadix(v)));
				}}
				required={ctx.required || undefined}
				disabled={isDisabled(ctx) || undefined}
			>
				<SelectTrigger aria-required={showRequired || undefined}>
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
