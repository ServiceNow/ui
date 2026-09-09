import { useGlideSubmit } from "@servicenow/react-components/hooks/useGlideSubmit";
import { NowForm } from "@servicenow/react-components/NowForm";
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
	const { submit, status, error } = useGlideSubmit("incident", "-1");

	return (
		<>
			<NowForm
				schema={schema}
				data={data}
				onChange={setData}
				actions={{
					submit: {
						label: status === "saving" ? "Creating…" : "Create",
						onSubmit: async (event) => {
							const { sysId } = await submit(event.data);
							if (sysId) console.log("created", sysId);
						},
					},
				}}
			/>
			{/* `error` is a GlideWriteError; `.message` is the user-safe reason. */}
			{error ? <p role="alert">{error.message}</p> : null}
		</>
	);
}
