import { NowField, NowForm, NowInstanceProvider } from "@servicenow/ui-react";
import { mockInstance } from "./mockInstance";

/**
 * The NowForm docs example, unchanged except for the provider: in a now-sdk
 * app the form talks to the instance it runs on, here to mockInstance.ts.
 */
export default function App() {
	return (
		<NowInstanceProvider instance={mockInstance}>
			{/* Table mode: the form fetches the schema, the UI layout, and the
			    record, then saves through the Glide record API on submit. */}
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
		</NowInstanceProvider>
	);
}
