import {
	FieldWrapper,
	Typeahead,
	useReferenceLookup,
} from "@servicenow/ui-react";
import type { WidgetContext } from "@servicenow/ui-sdk";
import { useState } from "react";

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

	// `ctx.displayValue` doesn't change on a pick, so keep the label here.
	const value = String(ctx.value ?? "");
	const [picked, setPicked] = useState({
		value,
		label: ctx.displayValue ?? "",
	});
	if (picked.value !== value)
		setPicked({ value, label: ctx.displayValue || value });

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
