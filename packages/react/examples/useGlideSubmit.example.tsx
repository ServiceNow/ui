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
	// `"-1"` (or "") means "new record", so `submit` inserts and resolves with
	// the new sys_id. An existing sys_id updates in place.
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
						// A rejected save rethrows here; NowForm catches it and shows
						// the user-safe message as its submit error.
						const result = await submit(event.data);
						// The row was written, but a rule replaced some values.
						if (result.status === "partial") {
							event.setFieldErrors(result.fieldErrors);
						}
						// After an insert, switch to the new sys_id so later saves update.
						if (result.sysId) setSysId(result.sysId);
					},
				},
			}}
		/>
	);
}
