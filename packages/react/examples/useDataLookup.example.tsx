import { useDataLookup } from "@servicenow/react-components/hooks/useDataLookup";
import { useGlideForm } from "@servicenow/react-components/hooks/useGlideForm";
import { NowSchemaForm } from "@servicenow/react-components/NowSchemaForm";
import { useState } from "react";

/**
 * Mirrors the platform's data-lookup behaviour in a hand-rolled form: editing
 * `impact` or `urgency` asks the server to recompute `priority`, and cascades
 * are followed server-side.
 */
export default function Example({ sysId }: { sysId: string }) {
	const { form } = useGlideForm("incident", sysId);
	const [data, setData] = useState<Record<string, unknown>>({});
	const [displayValues, setDisplayValues] = useState<Record<string, string>>(
		{},
	);

	const { recompute } = useDataLookup({
		table: "incident",
		sysId,
		fields: form?.dataLookupFields,
		encodedRecord: form?.meta.encodedRecord,
	});

	if (!form) return <p>Loading…</p>;

	return (
		<NowSchemaForm
			schema={form.schema}
			ui={form.ui}
			data={data}
			displayValues={displayValues}
			onChange={async (next, change) => {
				setData(next);
				// Returns only the fields that changed, or null when the edited
				// field drives no lookup.
				const updates = await recompute(change.field, next, displayValues);
				if (!updates) return;
				setData((current) => ({ ...current, ...updates.values }));
				setDisplayValues((current) => ({
					...current,
					...updates.displayValues,
				}));
			}}
		/>
	);
}
