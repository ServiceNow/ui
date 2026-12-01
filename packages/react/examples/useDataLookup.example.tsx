import type { LoadGlideFormResult } from "@servicenow/ui-sdk";
import { useDataLookup } from "@servicenow/ui-react/hooks/useDataLookup";
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
import { NowForm } from "@servicenow/ui-react/NowForm";
import { useRef, useState } from "react";

export default function Example({ sysId }: { sysId: string }) {
	const { form } = useGlideForm("incident", sysId);
	if (!form) return <p>Loading…</p>;
	return <IncidentForm form={form} sysId={sysId} />;
}

function IncidentForm({
	form,
	sysId,
}: {
	form: LoadGlideFormResult;
	sysId: string;
}) {
	const [data, setData] = useState(form.data);
	const [displayValues, setDisplayValues] = useState(form.displayValues);

	const latestLookup = useRef(0);

	const { recompute } = useDataLookup({
		table: "incident",
		sysId,
		fields: form.dataLookupFields,
		encodedRecord: form.meta.encodedRecord,
	});

	return (
		<NowForm
			schema={form.schema}
			ui={form.ui}
			data={data}
			displayValues={displayValues}
			onChange={async (next, change) => {
				setData(next);
				if (!form.dataLookupFields.some((f) => f.field === change.field))
					return;
				const lookupId = ++latestLookup.current;
				// `displayValues` still has the edited field's old label.
				const updates = await recompute(change.field, next, {
					...displayValues,
					[change.field]: String(change.value ?? ""),
				});
				if (!updates || lookupId !== latestLookup.current) return;
				setData((current) => ({ ...current, ...updates.values }));
				setDisplayValues((current) => ({
					...current,
					...updates.displayValues,
				}));
			}}
		/>
	);
}
