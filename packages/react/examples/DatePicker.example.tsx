import { DatePicker } from "@servicenow/ui-react/DatePicker";
import { Field } from "@servicenow/ui-react/Input";
import { useState } from "react";

export default function Example() {
	const [due, setDue] = useState<string | undefined>("2026-08-18");
	const [opened, setOpened] = useState<string | undefined>("2026-08-18T09:30");

	return (
		<div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 320 }}>
			<Field label="Due date" htmlFor="example-due">
				<DatePicker id="example-due" value={due} onValueChange={setDue} />
			</Field>

			<Field label="Opened" htmlFor="example-opened">
				<DatePicker
					id="example-opened"
					withTime
					value={opened}
					onValueChange={setOpened}
				/>
			</Field>
		</div>
	);
}
