import { NowSchemaForm } from "@servicenow/react-components";
import type { JSONSchema7 } from "json-schema";

const schema: JSONSchema7 = {
	type: "object",
	required: ["short_description"],
	properties: {
		short_description: { type: "string", title: "Short description" },
		description: { type: "string", title: "Description" },
	},
};

export default function IncidentForm() {
	return (
		<NowSchemaForm
			schema={schema}
			defaultData={{ short_description: "VPN down", description: "" }}
			submitLabel="Save"
			onSubmit={({ data }) => console.log("submit", data)}
		/>
	);
}
