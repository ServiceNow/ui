import { Button } from "@servicenow/react-components/Button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "@servicenow/react-components/Dialog";
import { Field, Input } from "@servicenow/react-components/Input";

export default function Example() {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button>Add work note</Button>
			</DialogTrigger>

			<DialogContent>
				<DialogTitle>Add work note</DialogTitle>
				<DialogDescription>
					Visible to fulfillers, not to the caller.
				</DialogDescription>

				<Field label="Note" htmlFor="note">
					<Input id="note" placeholder="What changed?" />
				</Field>

				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Cancel</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button>Add</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
