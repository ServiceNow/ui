import { NowField } from "@servicenow/ui-react/NowField";
import { NowForm } from "@servicenow/ui-react/NowForm";

export default function Example() {
	return (
		// Table mode: the form fetches the schema, the UI layout, and the record,
		// then saves through the Glide record API on submit. Nothing else to wire.
		<NowForm
			table="incident"
			sysId="1c741bd70b2322007518478d83673af3"
			actions={{
				submit: {
					label: "Update",
					onSubmit: async (event) => {
						// Runs after the built-in validation passes and before the save.
						if (!event.data.short_description) {
							event.setFieldErrors({
								short_description: ["Give the incident a summary."],
							});
							event.preventDefault();
						}
					},
				},
				onSuccess: (event) => {
					if (event.operation === "delete")
						console.log("navigate back to the list");
				},
			}}
		>
			{/* Children layer overrides on top of the platform layout. */}
			<NowField name="short_description" label="Summary" />
			<NowField name="description" widget="textarea" rows={5} />
		</NowForm>
	);
}

export function CreateExample() {
	return (
		// Create mode: no sysId, so the form loads the table's create layout and
		// inserts on save. `defaultData` prefills fields on top of the layout's
		// own defaults — including ones not on the view, like `cmdb_ci` here,
		// which are still sent with the insert.
		<NowForm
			table="incident"
			defaultData={{
				short_description: "Expense report page won't load",
				cmdb_ci: "27d32778c0a8000b00db970eeaa60f16",
			}}
			onCreated={(sysId) => console.log(`created incident ${sysId}`)}
		/>
	);
}
