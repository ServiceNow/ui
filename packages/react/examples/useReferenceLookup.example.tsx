import type { WidgetContext } from "@servicenow/core-components";
import { FieldWrapper } from "@servicenow/react-components/FieldWrapper";
import { useReferenceLookup } from "@servicenow/react-components/hooks/useReferenceLookup";
import { Typeahead } from "@servicenow/react-components/Typeahead";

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
