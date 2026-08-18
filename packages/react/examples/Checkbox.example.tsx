import { Checkbox } from "@servicenow/react-components/Checkbox";
import { useState } from "react";

export default function Example() {
	const [notify, setNotify] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* `label` renders the <label> and wires it to the box for you. */}
			<Checkbox
				label="Notify the caller on update"
				checked={notify}
				onCheckedChange={(next) => setNotify(next === true)}
			/>

			<Checkbox label="Include closed records" defaultChecked />

			{/* A parent of a partially-selected set. */}
			<Checkbox label="All assignment groups" checked="indeterminate" />

			<Checkbox label="Locked by policy" disabled />
		</div>
	);
}
