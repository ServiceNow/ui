import { Field } from "@servicenow/react-components/Input";
import { ReadOnlyValue } from "@servicenow/react-components/ReadOnlyValue";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<Field label="Number">
				<ReadOnlyValue name="number" value="INC0010023" />
			</Field>

			<Field label="Assigned to">
				<ReadOnlyValue name="assigned_to" value="Abel Tuter" />
			</Field>

			{/* A blank value renders as an em dash rather than an empty box. */}
			<Field label="Resolved by">
				<ReadOnlyValue name="resolved_by" value="" />
			</Field>
		</div>
	);
}
