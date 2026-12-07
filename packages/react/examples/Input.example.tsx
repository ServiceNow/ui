import { Field, Input } from "@servicenow/ui-react/Input";
import { MagnifyingGlassIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

export default function Example() {
	const [email, setEmail] = useState("");
	const invalid = email !== "" && !email.includes("@");

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			{/* `Field` owns the label, hint, and error; `Input` owns the control. */}
			<Field
				label="Short description"
				hint="One line, no punctuation."
				htmlFor="short-description"
			>
				<Input id="short-description" placeholder="VPN drops repeatedly" />
			</Field>

			<Field
				label="Caller email"
				htmlFor="caller-email"
				error={invalid ? "Enter a valid email address." : undefined}
			>
				<Input
					id="caller-email"
					type="email"
					value={email}
					invalid={invalid}
					onChange={(event) => setEmail(event.target.value)}
				/>
			</Field>

			<Field label="Search" htmlFor="search">
				<Input
					id="search"
					startIcon={<MagnifyingGlassIcon />}
					placeholder="Search incidents"
				/>
			</Field>

			<Field label="Assigned to" htmlFor="assigned-to-readonly">
				<Input id="assigned-to-readonly" value="Abel Tuter" readOnly />
			</Field>
		</div>
	);
}
