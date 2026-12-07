import { ScrollArea } from "@servicenow/ui-react/ScrollArea";

const notes = Array.from({ length: 24 }, (_, i) => ({
	id: `note-${i}`,
	text: `Work note ${i + 1}: callback attempted.`,
}));

export default function Example() {
	return (
		// A bounded height is required. Without one there is nothing to scroll.
		<ScrollArea
			style={{
				height: 200,
				maxWidth: 360,
				border: "1px solid var(--ds-border-subtle)",
				borderRadius: "var(--ds-radius-md)",
			}}
		>
			<ul style={{ margin: 0, padding: "8px 12px 8px 32px" }}>
				{notes.map((note) => (
					<li key={note.id}>{note.text}</li>
				))}
			</ul>
		</ScrollArea>
	);
}
