import type { LoadGlideFormResult } from "@servicenow/ui-sdk";
import { useDataLookup } from "@servicenow/ui-react/hooks/useDataLookup";
import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
import { NowForm } from "@servicenow/ui-react/NowForm";
import { useRef, useState } from "react";

/**
 * Mirrors the platform's data-lookup behavior in a hand-rolled form: editing
 * `impact` or `urgency` asks the server to recompute `priority`. The hook
 * follows cascades itself, one definition request at a time.
 */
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
	// Seed from the loaded record so the form starts with its stored values.
	const [data, setData] = useState(form.data);
	const [displayValues, setDisplayValues] = useState(form.displayValues);

	// Numbers each edit so an older recompute can't overwrite a newer one.
	const latest = useRef(0);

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
				const requestId = ++latest.current;
				// Every field the lookups returned, or null when the edited
				// field drives no lookup. `displayValues` still holds the edited
				// field's old label, so send its new value in its place.
				const updates = await recompute(change.field, next, {
					...displayValues,
					[change.field]: String(change.value ?? ""),
				});
				if (!updates || requestId !== latest.current) return;
				setData((current) => ({ ...current, ...updates.values }));
				setDisplayValues((current) => ({
					...current,
					...updates.displayValues,
				}));
			}}
		/>
	);
}
