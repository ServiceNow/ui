import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/ui-react/AlertDialog";
import { Button } from "@servicenow/ui-react/Button";
import { useGlideDelete } from "@servicenow/ui-react/hooks/useGlideDelete";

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
								variant="primary"
								onClick={async () => {
									try {
										await remove();
										onDeleted();
									} catch {
										// `error` already holds the failure.
									}
								}}
							>
								Delete
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			{error ? <p role="alert">{error.message}</p> : null}
		</>
	);
}
