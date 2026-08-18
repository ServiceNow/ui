import type { WidgetContext } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { useDependentChoices } from "@servicenow/react-components/hooks/useDependentChoices";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@servicenow/react-components/Select";

/**
 * A choice widget that stays in sync with its controlling field — pick a new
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
			<Select value={value} onValueChange={ctx.setValue} disabled={loading}>
				<SelectTrigger>
					<SelectValue placeholder={loading ? "Loading…" : "Choose one"} />
				</SelectTrigger>
				<SelectContent>
					{options.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</FieldWrapper>
	);
}
