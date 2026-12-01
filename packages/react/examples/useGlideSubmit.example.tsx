import { useGlideSubmit } from "@servicenow/ui-react/hooks/useGlideSubmit";
import { NowForm } from "@servicenow/ui-react/NowForm";
import type { JSONSchema7 } from "json-schema";
import { useState } from "react";

const schema: JSONSchema7 = {
	type: "object",
	properties: {
		short_description: { type: "string", title: "Summary" },
		description: { type: "string", title: "Description" },
	},
	required: ["short_description"],
};

export default function Example() {
	const [data, setData] = useState<Record<string, unknown>>({});
	const [sysId, setSysId] = useState("-1");
	const { submit, status } = useGlideSubmit("incident", sysId);

	return (
		<NowForm
			schema={schema}
			data={data}
			onChange={setData}
			actions={{
				submit: {
					label: status === "saving" ? "Saving…" : "Save",
					onSubmit: async (event) => {
						const result = await submit(event.data);
						if (result.status === "partial") {
							event.setFieldErrors(result.fieldErrors);
						}
						if (result.sysId) setSysId(result.sysId);
					},
				},
			}}
		/>
	);
}
