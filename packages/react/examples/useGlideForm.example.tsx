import { useGlideForm } from "@servicenow/react-components/hooks/useGlideForm";
import { NowForm } from "@servicenow/react-components/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useMemo } from "react";

/** Drop every field except the ones we want on this screen. */
function trimToFields(schema: JSONSchema7 | undefined, keep: string[]) {
	if (!schema?.properties) return undefined;
	const properties = Object.fromEntries(
		Object.entries(schema.properties).filter(([name]) => keep.includes(name)),
	);
	return { ...schema, properties } as JSONSchema7;
}

export default function Example({ sysId }: { sysId: string }) {
	// Load the record yourself when you need to transform the schema before the
	// form sees it. `form` is null until the fetch resolves.
	const { form, error, reload } = useGlideForm("incident", sysId, {
		view: "default",
	});

	const schema = useMemo(
		() =>
			trimToFields(form?.schema, ["number", "short_description", "priority"]),
		[form],
	);

	if (error) return <p role="alert">{error}</p>;
	if (!schema) return <p>Loading…</p>;

	return (
		<NowForm
			schema={schema}
			ui={form?.ui}
			defaultData={form?.data}
			displayValues={form?.displayValues}
			actions={{
				submit: {
					onSubmit: async () => {
						await reload();
					},
				},
			}}
		/>
	);
}
