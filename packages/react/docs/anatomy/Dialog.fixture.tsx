import * as DialogModule from "../../src/components/Dialog";
import type { AnatomyFixture } from "./types";

const {
	Dialog,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} = DialogModule;

export default {
	module: DialogModule,
	render: () => (
		<Dialog open>
			<DialogTrigger data-anatomy="DialogTrigger">Add work note</DialogTrigger>
			<DialogContent data-anatomy="DialogContent">
				<DialogHeader data-anatomy="DialogHeader">
					<DialogTitle data-anatomy="DialogTitle">Add work note</DialogTitle>
					<DialogDescription data-anatomy="DialogDescription">
						Visible to fulfillers.
					</DialogDescription>
				</DialogHeader>
				<DialogBody data-anatomy="DialogBody">Note</DialogBody>
				<DialogFooter data-anatomy="DialogFooter">
					<DialogClose data-anatomy="DialogClose">Cancel</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
} satisfies AnatomyFixture;
