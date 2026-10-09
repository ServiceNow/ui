import type { ListRecord, NowListCellContext } from "@servicenow/nui-react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@servicenow/nui-react/AlertDialog";
import { Button } from "@servicenow/nui-react/Button";
import { useGlideDelete } from "@servicenow/nui-react/hooks/useGlideDelete";
import { NowList } from "@servicenow/nui-react/NowList";

function RowActions({
	record,
	list,
}: {
	record: ListRecord;
	list: NowListCellContext;
}) {
	const sysId = record.sysId ?? "";
	const { remove, status, error } = useGlideDelete("incident", sysId);
	const number = record.fields.number?.displayValue;

	return (
		<>
			<Button
				size="sm"
				variant="secondary"
				onClick={() => window.location.assign(`/incident.do?sys_id=${sysId}`)}
			>
				Edit
			</Button>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button size="sm" variant="negative" disabled={status === "deleting"}>
						Delete
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogTitle>Delete {number}?</AlertDialogTitle>
					<AlertDialogDescription>This can't be undone.</AlertDialogDescription>
					<AlertDialogFooter>
						<AlertDialogCancel asChild>
							<Button variant="secondary">Cancel</Button>
						</AlertDialogCancel>
						<AlertDialogAction asChild>
							<Button
								variant="negative"
								onClick={() =>
									// `remove` rejects on failure (shown via `error` below), so
									// the list only reloads once the record is gone.
									remove().then(
										() => list.refetch(),
										() => {},
									)
								}
							>
								Delete
							</Button>
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			{error ? <span role="alert">{error.message}</span> : null}
		</>
	);
}

export default function Example() {
	return (
		<NowList
			table="incident"
			caption="Incidents"
			onRowClick={(r) => console.log("open", r.sysId)}
			columns={[
				{ field: "number", label: "Number" },
				{ field: "short_description", label: "Summary" },
				// Render-only: there's no `actions` field to sort, group or filter by.
				{
					field: "actions",
					label: "Actions",
					sortable: false,
					groupable: false,
					filterable: false,
					render: (record, list) => <RowActions record={record} list={list} />,
				},
			]}
		/>
	);
}
