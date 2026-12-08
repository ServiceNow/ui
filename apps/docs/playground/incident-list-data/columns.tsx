import { Badge, type NowListColumn } from "@servicenow/ui-react";

/** The columns of the NowList docs example. */
export const columns: NowListColumn[] = [
	{ field: "number", label: "Number", width: 120 },
	{ field: "short_description", label: "Summary" },
	{
		field: "priority",
		label: "Priority",
		width: 100,
		align: "center",
		render: (record) => (
			<Badge
				tone={record.fields.priority?.value === "1" ? "negative" : "neutral"}
			>
				{record.fields.priority?.displayValue}
			</Badge>
		),
	},
	{ field: "assigned_to", label: "Assigned to" },
	// Opt one column out of header sorting.
	{ field: "sys_updated_on", label: "Updated", sortable: false },
];
