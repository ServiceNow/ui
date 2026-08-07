import { Switch } from "@servicenow/react-components/Switch";
import { useState } from "react";

export default function Example() {
	const [live, setLive] = useState(true);

	return (
		<div style={{ display: "grid", gap: 8 }}>
			{/* Takes effect immediately — no Save button involved. */}
			<Switch label="Live updates" checked={live} onCheckedChange={setLive} />

			<Switch label="Group by assignment group" defaultChecked={false} />
			<Switch label="Managed by policy" defaultChecked disabled />
		</div>
	);
}
