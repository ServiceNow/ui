import {
	RadioGroup,
	RadioGroupItem,
} from "@servicenow/react-components/RadioGroup";
import { useState } from "react";

export default function Example() {
	const [impact, setImpact] = useState("2");

	return (
		<div style={{ display: "grid", gap: 24 }}>
			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Impact</legend>
				<RadioGroup value={impact} onValueChange={setImpact}>
					<RadioGroupItem value="1" label="High — the whole site is affected" />
					<RadioGroupItem value="2" label="Medium — one team is affected" />
					<RadioGroupItem value="3" label="Low — one person is affected" />
				</RadioGroup>
			</fieldset>

			<fieldset style={{ border: 0, padding: 0 }}>
				<legend>Contact preference</legend>
				<RadioGroup defaultValue="email" orientation="horizontal">
					<RadioGroupItem value="email" label="Email" />
					<RadioGroupItem value="phone" label="Phone" />
					<RadioGroupItem value="none" label="Don't contact me" disabled />
				</RadioGroup>
			</fieldset>
		</div>
	);
}
