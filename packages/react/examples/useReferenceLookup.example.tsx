import {
	FieldWrapper,
	Typeahead,
	useReferenceLookup,
} from "@servicenow/ui-react";
import type { WidgetContext } from "@servicenow/ui-sdk";

export default function Example({ ctx }: { ctx: WidgetContext }) {
	const { setSearch, options, loading, error } = useReferenceLookup({
		table: ctx.table,
		field: ctx.name,
		sysId: ctx.sysId,
		schema: ctx.schema,
		formData: ctx.formData,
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
				onSelect={(option) => ctx.setValue(option.value, option.label)}
				onClear={() => ctx.setValue("")}
			/>
		</FieldWrapper>
	);
}
