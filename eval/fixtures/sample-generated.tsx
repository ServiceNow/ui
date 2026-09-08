import { NowForm } from "@servicenow/react-components";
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
		<NowForm
			schema={schema}
			defaultData={{ short_description: "VPN down", description: "" }}
			actions={{
				submit: {
					label: "Save",
					onSubmit: ({ data }) => console.log("submit", data),
				},
			}}
		/>
	);
}
