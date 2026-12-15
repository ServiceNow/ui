import { useGlideForm } from "@servicenow/ui-react/hooks/useGlideForm";
import { useGlideSubmit } from "@servicenow/ui-react/hooks/useGlideSubmit";
import { NowForm } from "@servicenow/ui-react/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useMemo } from "react";

function trimToFields(schema: JSONSchema7 | undefined, keep: string[]) {
	if (!schema?.properties) return undefined;
	const properties = Object.fromEntries(
		Object.entries(schema.properties).filter(([name]) => keep.includes(name)),
	);
	return { ...schema, properties } as JSONSchema7;
}

export default function Example({ sysId }: { sysId: string }) {
	const { form, error, refetch } = useGlideForm("incident", sysId, {
		view: "default",
	});
	const { submit } = useGlideSubmit("incident", sysId);

	const schema = useMemo(
		() =>
			trimToFields(form?.schema, ["number", "short_description", "priority"]),
		[form],
	);

	if (error) return <p role="alert">{error}</p>;
	if (!schema) return <p>Loading…</p>;

	return (
		<NowForm
			// NowForm reads `defaultData` only on mount.
			key={form?.meta.modCount}
			schema={schema}
			ui={form?.ui}
			defaultData={form?.data}
			displayValues={form?.displayValues}
			actions={{
				submit: {
					onSubmit: async (event) => {
						await submit(event.data);
						await refetch();
					},
				},
			}}
		/>
	);
}
