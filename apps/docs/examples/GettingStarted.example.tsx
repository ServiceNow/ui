import { Button } from "@servicenow/nui-react/Button";
import {
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@servicenow/nui-react/Card";
import { Field } from "@servicenow/nui-react/Input";
import { NotificationMessage } from "@servicenow/nui-react/NotificationMessage";
import { Textarea } from "@servicenow/nui-react/Textarea";
import { useState } from "react";

type Note = { id: number; text: string; time: string };

export default function App() {
	const [draft, setDraft] = useState("");
	const [notes, setNotes] = useState<Note[]>([]);
	const [savedId, setSavedId] = useState<number | null>(null);

	function addNote() {
		const time = new Date().toLocaleTimeString([], { timeStyle: "short" });
		const id = Date.now();
		setNotes([{ id, text: draft.trim(), time }, ...notes]);
		setDraft("");
		setSavedId(id);
	}

	return (
		<Card style={{ width: "100%", maxWidth: 480 }}>
			<CardHeader>
				<CardTitle>INC0010023</CardTitle>
			</CardHeader>
			<CardBody style={{ display: "grid", gap: 16 }}>
				<Field label="Work note" htmlFor="work-note">
					<Textarea
						id="work-note"
						rows={3}
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
					/>
				</Field>
				<Button disabled={!draft.trim()} onClick={addNote}>
					Add work note
				</Button>
				{savedId !== null && (
					<NotificationMessage
						key={savedId}
						autoDismiss={3000}
						onDismiss={() => setSavedId(null)}
					>
						Work note added.
					</NotificationMessage>
				)}
			</CardBody>
			{notes.length > 0 && (
				<CardFooter>
					<ul
						style={{ margin: 0, padding: 0, listStyle: "none", width: "100%" }}
					>
						{notes.map((note) => (
							<li key={note.id} style={{ padding: "8px 0" }}>
								<div
									style={{ fontSize: 12, color: "var(--ds-text-secondary)" }}
								>
									{note.time}
								</div>
								{note.text}
							</li>
						))}
					</ul>
				</CardFooter>
			)}
		</Card>
	);
}
