import { NowSchemaField } from "@servicenow/react-components/NowSchemaField";
import { NowSchemaForm } from "@servicenow/react-components/NowSchemaForm";

export default function Example() {
	return (
		// Table mode: the form fetches the schema, the UI layout, and the record,
		// then saves through the Glide record API on submit. Nothing else to wire.
		<NowSchemaForm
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
			<NowSchemaField name="short_description" label="Summary" />
			<NowSchemaField name="description" widget="textarea" rows={5} />
		</NowSchemaForm>
	);
}
