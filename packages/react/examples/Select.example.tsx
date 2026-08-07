import { Field } from "@servicenow/react-components/Input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "@servicenow/react-components/Select";
import { useState } from "react";

export default function Example() {
	const [state, setState] = useState("2");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 280 }}>
			<Field label="State" htmlFor="state">
				<Select value={state} onValueChange={setState}>
					<SelectTrigger id="state">
						<SelectValue placeholder="Choose a state" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="1">New</SelectItem>
						<SelectItem value="2">In progress</SelectItem>
						<SelectItem value="3">On hold</SelectItem>
						<SelectSeparator />
						<SelectItem value="6">Resolved</SelectItem>
						<SelectItem value="7">Closed</SelectItem>
					</SelectContent>
				</Select>
			</Field>

			{/* Groups get a non-selectable heading. */}
			<Field label="Assignment group" htmlFor="assignment-group">
				<Select defaultValue="network">
					<SelectTrigger id="assignment-group">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							<SelectLabel>Infrastructure</SelectLabel>
							<SelectItem value="network">Network</SelectItem>
							<SelectItem value="database">Database</SelectItem>
						</SelectGroup>
						<SelectGroup>
							<SelectLabel>Support</SelectLabel>
							<SelectItem value="service-desk">Service Desk</SelectItem>
							<SelectItem value="field" disabled>
								Field Services (full)
							</SelectItem>
						</SelectGroup>
					</SelectContent>
				</Select>
			</Field>
		</div>
	);
}
