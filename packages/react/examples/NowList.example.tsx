import { Badge } from "@servicenow/react-components/Badge";
import { NowList } from "@servicenow/react-components/NowList";

export default function Example() {
	return (
		// Table mode: the list fetches its own rows, and sorting, filtering,
		// grouping, and paging all happen server-side.
		<NowList
			table="incident"
			query="active=true"
			caption="Open incidents"
			defaultLimit={10}
			defaultSort={{ field: "number", dir: "desc" }}
			columns={[
				{ field: "number", label: "Number", width: 120 },
				{ field: "short_description", label: "Summary" },
				{
					field: "priority",
					label: "Priority",
					width: 100,
					align: "center",
					render: (record) => (
						<Badge
							tone={
								record.fields.priority?.value === "1" ? "negative" : "neutral"
							}
						>
							{record.fields.priority?.displayValue}
						</Badge>
					),
				},
				{ field: "assigned_to", label: "Assigned to" },
				// Free-text sorting and filtering on this column make no sense.
				{ field: "sys_updated_on", label: "Updated", sortable: false },
			]}
			onRowClick={(record) => console.log("open", record.sysId)}
		/>
	);
}
