import { NowField } from "@servicenow/react-components/NowField";
import { NowForm } from "@servicenow/react-components/NowForm";

export default function Example() {
	return (
		// Table mode: the form fetches the schema, the UI layout, and the record,
		// then saves through the Glide record API on submit. Nothing else to wire.
		<NowForm
			table="incident"
			sysId="a9e9c33dc61122760072455df62663d2"
			submitLabel="Update"
			onSubmit={async (event) => {
				// Runs after the built-in validation passes and before the save.
				if (!event.data.short_description) {
					event.setFieldErrors({
						short_description: ["Give the incident a summary."],
					});
					event.preventDefault();
				}
			}}
			onDeleted={() => console.log("navigate back to the list")}
		>
			{/* Children layer overrides on top of the platform layout. */}
			<NowField name="short_description" label="Summary" />
			<NowField name="description" widget="textarea" rows={5} />
		</NowForm>
	);
}
