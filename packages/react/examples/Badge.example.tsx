import { Badge } from "@servicenow/ui-react/Badge";

export default function Example() {
	return (
		<div
			style={{
				display: "flex",
				flexWrap: "wrap",
				gap: 8,
				alignItems: "center",
			}}
		>
			<Badge>Draft</Badge>
			<Badge tone="accent">New</Badge>
			<Badge tone="positive" dot>
				Resolved
			</Badge>
			<Badge tone="caution" dot>
				Awaiting info
			</Badge>
			<Badge tone="negative" dot>
				Breached
			</Badge>
			<Badge tone="outline">P4</Badge>
		</div>
	);
}
