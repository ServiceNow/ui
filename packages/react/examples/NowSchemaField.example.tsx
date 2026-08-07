import { Badge } from "@servicenow/react-components/Badge";
import { NowSchemaField } from "@servicenow/react-components/NowSchemaField";
import { NowSchemaForm } from "@servicenow/react-components/NowSchemaForm";

export default function Example() {
	return (
		// `selective` — render exactly these fields, in this order, and nothing
		// else from the schema.
		<NowSchemaForm table="incident" sysId="a9e9c33d" selective>
			<NowSchemaField name="number" readOnly />

			<NowSchemaField
				name="short_description"
				label="Summary"
				placeholder="One line, no punctuation"
			/>

			{/* Force a widget the schema wouldn't have picked. */}
			<NowSchemaField name="description" widget="textarea" rows={6} />

			{/* Field-level validation, run at submit alongside the built-in rules. */}
			<NowSchemaField
				name="assigned_to"
				validate={({ value, data }) =>
					data.state === "2" && !value
						? "In-progress incidents need an assignee."
						: null
				}
			/>

			{/* `render` takes over the field completely — everything but `name`
			    is ignored. */}
			<NowSchemaField
				name="priority"
				render={(ctx) => (
					<Badge tone={ctx.value === "1" ? "negative" : "neutral"}>
						P{String(ctx.value)}
					</Badge>
				)}
			/>
		</NowSchemaForm>
	);
}
