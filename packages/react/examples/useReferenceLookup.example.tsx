import { FieldWrapper } from "@servicenow/ui-react/FieldWrapper";
import { useReferenceLookup } from "@servicenow/ui-react/hooks/useReferenceLookup";
import { Typeahead } from "@servicenow/ui-react/Typeahead";
import type { WidgetContext } from "@servicenow/ui-sdk";

/**
 * A reference-field widget. The hook debounces the query, cancels in-flight
 * requests, and evaluates the field's reference qualifier against the form's
 * unsaved edits — so a "Department" lookup narrows to the company picked a
 * moment ago, without saving first.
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
	const { setSearch, options, loading, error } = useReferenceLookup({
		table,
		field: ctx.name,
		sysId,
		schema: ctx.schema,
		formData,
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Typeahead
				valueLabel={ctx.displayValue ?? ""}
				selectedValue={String(ctx.value ?? "")}
				options={options}
				loading={loading}
				error={error}
				onSearch={setSearch}
				onSelect={(option) => ctx.setValue(option.value)}
				onClear={() => ctx.setValue("")}
			/>
		</FieldWrapper>
	);
}
