import {
	FieldWrapper,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	useDependentChoices,
} from "@servicenow/ui-react";
import type { WidgetContext } from "@servicenow/ui-sdk";

// Radix Select throws on an empty item value, so "-- None --" uses a sentinel.
const NONE = "__none__";

/**
 * A choice widget that stays in sync with its controlling field: pick a new
 * `category` and this `subcategory` re-fetches the filtered list, clearing
 * itself if the current value is no longer valid.
 */
export default function Example({
	ctx,
	table,
	sysId,
	formData,
}: {
	ctx: WidgetContext;
	table: string;
	sysId: string;
	formData: Record<string, unknown>;
}) {
	const value = String(ctx.value ?? "");

	const { options, loading } = useDependentChoices({
		schema: ctx.schema,
		field: ctx.name,
		value,
		table,
		sysId,
		formData,
		onClear: () => ctx.setValue(""),
		// Report the live list so validation checks it, not the load-time one.
		onOptionsChange: ctx.setOptions,
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Select
				value={value}
				onValueChange={(next) => ctx.setValue(next === NONE ? "" : next)}
				disabled={loading}
			>
				<SelectTrigger>
					<SelectValue placeholder={loading ? "Loading…" : "Choose one"} />
				</SelectTrigger>
				<SelectContent>
					{/* Offer a way to clear only when the field isn't required. */}
					{!ctx.required && <SelectItem value={NONE}>-- None --</SelectItem>}
					{options
						.filter((option) => option.value !== "")
						.map((option) => (
							<SelectItem key={option.value} value={option.value}>
								{option.label}
							</SelectItem>
						))}
				</SelectContent>
			</Select>
		</FieldWrapper>
	);
}
