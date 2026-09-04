import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/react-components/AlertDialog";
import { Button } from "@servicenow/react-components/Button";
import { useGlideDelete } from "@servicenow/react-components/hooks/useGlideDelete";

export default function Example({
	sysId,
	onDeleted,
}: {
	sysId: string;
	onDeleted: () => void;
}) {
	const { remove, status, error } = useGlideDelete("incident", sysId);

	return (
		<>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button variant="negative" disabled={status === "deleting"}>
						{status === "deleting" ? "Deleting…" : "Delete"}
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogTitle>Delete this incident?</AlertDialogTitle>
					<AlertDialogDescription>This can't be undone.</AlertDialogDescription>
					<AlertDialogFooter>
						<AlertDialogCancel asChild>
							<Button variant="secondary">Cancel</Button>
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button
								variant="negative"
								onClick={async () => {
									// `remove` rethrows, so guard if you handle it here.
									await remove();
									onDeleted();
								}}
							>
								Delete
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			{/* `error` is a GlideWriteError; `.message` is the user-safe reason —
			    a rule blocking the delete reads as such, not as a raw 403. */}
			{error ? <p role="alert">{error.message}</p> : null}
		</>
	);
}
