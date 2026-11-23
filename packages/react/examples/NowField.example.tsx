import { Badge } from "@servicenow/ui-react/Badge";
import { NowField } from "@servicenow/ui-react/NowField";
import { NowForm } from "@servicenow/ui-react/NowForm";

export default function Example() {
	return (
		// `selective` — render exactly these fields, in this order, and nothing
		// else from the schema.
		<NowForm table="incident" sysId="a9e9c33d" selective>
			<NowField name="number" readOnly />

			<NowField
				name="short_description"
				label="Summary"
				placeholder="One line, no punctuation"
			/>

			{/* Force a widget the schema wouldn't have picked. */}
			<NowField name="description" widget="textarea" rows={6} />

			{/* Field-level validation, run at submit alongside the built-in rules. */}
			<NowField
				name="assigned_to"
				validate={({ value, data }) =>
					data.state === "2" && !value
						? "In-progress incidents need an assignee."
						: null
				}
			/>

			{/* `render` replaces the widget. The marker's other props still feed
			    `ctx.ui`, and the form still renders the field's errors below. */}
			<NowField
				name="priority"
				render={(ctx) => (
					<Badge tone={ctx.value === "1" ? "negative" : "neutral"}>
						P{String(ctx.value)}
					</Badge>
				)}
			/>
		</NowForm>
	);
}
