import {
	Badge,
	Button,
	Card,
	CardBody,
	CardFooter,
	CardHeader,
	CardSubtitle,
	CardTitle,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
	Field,
	Textarea,
} from "@servicenow/nui-react";
import { useState } from "react";

export default function App() {
	const [notes, setNotes] = useState<string[]>([]);
	const [draft, setDraft] = useState("");

	const addNote = () => {
		if (!draft.trim()) return;
		setNotes((prev) => [...prev, draft.trim()]);
		console.log("Added a work note:", draft.trim());
		setDraft("");
	};

	return (
		<Card style={{ maxWidth: 520 }}>
			<CardHeader>
				<CardTitle>INC0010023</CardTitle>
				<CardSubtitle>
					VPN drops every few minutes from the Munich office
				</CardSubtitle>
			</CardHeader>
			<CardBody>
				{notes.length === 0 ? (
					<p>No work notes yet.</p>
				) : (
					<ol>
						{notes.map((note, i) => (
							<li key={i}>{note}</li>
						))}
					</ol>
				)}
			</CardBody>
			<CardFooter>
				<Badge tone="caution" dot>
					In progress
				</Badge>
				<Dialog>
					<DialogTrigger asChild>
						<Button size="sm">Add work note</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogTitle>Add work note</DialogTitle>
						<DialogDescription>
							Visible to fulfillers, not to the caller.
						</DialogDescription>
						<Field label="Note" htmlFor="note">
							<Textarea
								id="note"
								value={draft}
								onChange={(event) => setDraft(event.target.value)}
							/>
						</Field>
						<DialogFooter>
							<DialogClose asChild>
								<Button variant="secondary">Cancel</Button>
							</DialogClose>
							<DialogClose asChild>
								<Button onClick={addNote}>Add</Button>
							</DialogClose>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</CardFooter>
		</Card>
	);
}
