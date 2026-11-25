import { Avatar, Badge, type NowListColumn } from "@servicenow/nui-react";

const priorityTone = {
	"1": "negative",
	"2": "caution",
	"3": "accent",
	"4": "neutral",
} as const;

const initials = (name: string) =>
	name
		.split(" ")
		.map((part) => part[0])
		.join("")
		.slice(0, 2);

export const columns: NowListColumn[] = [
	{ field: "number", label: "Number", width: 130 },
	{ field: "short_description", label: "Short description" },
	{
		field: "priority",
		label: "Priority",
		width: 140,
		render: (record) => {
			const { value, displayValue } = record.fields.priority ?? {};
			return (
				<Badge
					tone={priorityTone[value as keyof typeof priorityTone] ?? "neutral"}
				>
					{displayValue}
				</Badge>
			);
		},
	},
	{
		field: "state",
		label: "State",
		width: 130,
		render: (record) => {
			const state = record.fields.state?.displayValue ?? "";
			return (
				<Badge
					tone={state === "Resolved" ? "positive" : "outline"}
					dot={state === "Resolved"}
				>
					{state}
				</Badge>
			);
		},
	},
	{
		field: "assigned_to",
		label: "Assigned to",
		width: 200,
		render: (record) => {
			const name = record.fields.assigned_to?.displayValue ?? "";
			return (
				<span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
					<Avatar size="sm" fallback={initials(name)} />
					{name}
				</span>
			);
		},
	},
	{ field: "assignment_group", label: "Group", width: 140 },
	{ field: "opened_at", label: "Opened", width: 120 },
];
