import { Field } from "@servicenow/react-components/Input";
import { Textarea } from "@servicenow/react-components/Textarea";
import { useState } from "react";

const LIMIT = 400;

export default function Example() {
	const [note, setNote] = useState("");
	const tooLong = note.length > LIMIT;

	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 420 }}>
			<Field
				label="Description"
				hint="What happened, and what you expected."
				htmlFor="description"
			>
				<Textarea id="description" rows={4} />
			</Field>

			<Field
				label="Work note"
				htmlFor="work-note"
				hint={`${note.length}/${LIMIT}`}
				error={tooLong ? `Trim to ${LIMIT} characters or fewer.` : undefined}
			>
				<Textarea
					id="work-note"
					rows={3}
					value={note}
					invalid={tooLong}
					onChange={(event) => setNote(event.target.value)}
				/>
			</Field>
		</div>
	);
}
