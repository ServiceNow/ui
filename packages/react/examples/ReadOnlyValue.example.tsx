import { ReadOnlyValue } from "@servicenow/ui-react/ReadOnlyValue";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			{/* ReadOnlyValue takes no `id`, so a wrapping <label> names the input. */}
			<label style={{ display: "grid", gap: 4 }}>
				Number
				<ReadOnlyValue name="number" value="INC0010023" />
			</label>

			<label style={{ display: "grid", gap: 4 }}>
				Assigned to
				<ReadOnlyValue name="assigned_to" value="Abel Tuter" />
			</label>

			{/* A blank value renders as an em dash rather than an empty box. */}
			<label style={{ display: "grid", gap: 4 }}>
				Resolved by
				<ReadOnlyValue name="resolved_by" value="" />
			</label>
		</div>
	);
}
