import {
	FieldWrapper,
	Typeahead,
	useReferenceLookup,
} from "@servicenow/ui-react";
import type { WidgetContext } from "@servicenow/ui-sdk";
import { useState } from "react";

/**
 * A reference-field widget. The hook debounces the query, ignores responses
 * from superseded requests, and evaluates the field's reference qualifier
 * against the form's unsaved edits, so a "Department" lookup narrows to the
 * company picked a moment ago, without saving first.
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

	// `ctx.displayValue` isn't refreshed on a pick, so track the label locally.
	const [picked, setPicked] = useState({
		value: String(ctx.value ?? ""),
		label: ctx.displayValue ?? "",
	});

	return (
		<FieldWrapper ctx={ctx}>
			<Typeahead
				valueLabel={picked.label}
				selectedValue={picked.value}
				options={options}
				loading={loading}
				error={error}
				onSearch={setSearch}
				onSelect={(option) => {
					setPicked({ value: option.value, label: option.label });
					ctx.setValue(option.value);
				}}
				onClear={() => {
					setPicked({ value: "", label: "" });
					ctx.setValue("");
				}}
			/>
		</FieldWrapper>
	);
}
