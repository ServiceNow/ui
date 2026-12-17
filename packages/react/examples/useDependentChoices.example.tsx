import {
	NowField,
	NowForm,
	useDependentChoices,
	useGlideForm,
} from "@servicenow/ui-react";
import { useState } from "react";

export default function Example({ sysId }: { sysId: string }) {
	const { form, error } = useGlideForm("incident", sysId);
	const [edited, setEdited] = useState<{
		form: typeof form;
		values: Record<string, unknown>;
	} | null>(null);
	const valuesOf = (current: typeof edited) =>
		(current?.form === form ? current.values : form?.data) ?? {};
	const data = valuesOf(edited);
	const edit = (values: Record<string, unknown>) => setEdited({ form, values });

	const { form: liveForm } = useDependentChoices({
		table: "incident",
		sysId,
		form,
		data,
		onClear: (field) =>
			setEdited((current) => ({
				form,
				values: { ...valuesOf(current), [field]: "" },
			})),
	});

	if (error) return <p role="alert">{error}</p>;
	if (!liveForm) return <p>Loading…</p>;

	return (
		<NowForm
			schema={liveForm.schema}
			ui={liveForm.ui}
			data={data}
			displayValues={liveForm.displayValues}
			onChange={edit}
			selective
		>
			<NowField name="category" />
			<NowField name="subcategory" />
		</NowForm>
	);
}
