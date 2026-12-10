import { Button } from "@servicenow/ui-react/Button";
import { DownloadIcon, PlusIcon, TrashIcon } from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16 }}>
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button onClick={() => console.log("saved")}>Save</Button>
				<Button variant="secondary">Cancel</Button>
				<Button variant="tertiary" startIcon={<PlusIcon />}>
					Add note
				</Button>
				<Button variant="negative" startIcon={<TrashIcon />}>
					Delete
				</Button>
				<Button variant="bare" size="sm">
					Skip
				</Button>
				<Button variant="bare" iconOnly aria-label="Delete attachment">
					<TrashIcon />
				</Button>
				<Button disabled>Unavailable</Button>
			</div>

			{/* Sizes, and an icon after the label. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button size="sm">Small</Button>
				<Button size="md">Medium</Button>
				<Button size="lg">Large</Button>
				<Button variant="secondary" endIcon={<DownloadIcon />}>
					Export
				</Button>
			</div>
		</div>
	);
}
