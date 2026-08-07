import { ScrollArea } from "@servicenow/react-components/ScrollArea";

const notes = Array.from({ length: 24 }, (_, i) => ({
	id: `note-${i}`,
	text: `Work note ${i + 1} — callback attempted.`,
}));

export default function Example() {
	return (
		// A bounded height is required — without one there is nothing to scroll.
		<ScrollArea style={{ height: 200, maxWidth: 360 }}>
			<ul style={{ margin: 0, paddingInlineStart: 20 }}>
				{notes.map((note) => (
					<li key={note.id}>{note.text}</li>
				))}
			</ul>
		</ScrollArea>
	);
}
