import {
	NotificationMessage,
	NotificationStack,
} from "@servicenow/ui-react/NotificationMessage";
import { useState } from "react";

type Note = {
	id: number;
	level: "neutral" | "positive" | "caution" | "negative";
	text: string;
};

const initial: Note[] = [
	{ id: 1, level: "neutral", text: "Linked tasks were reassigned." },
	{ id: 2, level: "positive", text: "The change request was approved." },
	{ id: 3, level: "caution", text: "Two attachments were skipped." },
	{
		id: 4,
		level: "negative",
		text: "This claim is locked and may not be saved.",
	},
];

export default function Example() {
	const [notes, setNotes] = useState(initial);
	const close = (id: number) =>
		setNotes((prev) => prev.filter((n) => n.id !== id));

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
			<NotificationStack>
				{notes.map((note) => (
					<NotificationMessage
						key={note.id}
						level={note.level}
						onDismiss={() => close(note.id)}
					>
						{note.text}
					</NotificationMessage>
				))}
			</NotificationStack>
			{notes.length === 0 && (
				<button type="button" onClick={() => setNotes(initial)}>
					Bring them back
				</button>
			)}
		</div>
	);
}
