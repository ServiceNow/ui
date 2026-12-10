import { Button } from "@servicenow/ui-react/Button";
import {
	DownloadIcon,
	GearIcon,
	PlusIcon,
	TrashIcon,
} from "@servicenow/ui-react/icons";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16 }}>
			{/* Variants. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button>Primary</Button>
				<Button variant="secondary">Secondary</Button>
				<Button variant="tertiary">Tertiary</Button>
				<Button variant="negative">Negative</Button>
				<Button variant="bare">Bare</Button>
				<Button disabled>Disabled</Button>
			</div>

			{/* Sizes. */}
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
			</div>

			{/* Icons before or after the label, and an icon-only button. */}
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center",
				}}
			>
				<Button startIcon={<PlusIcon />}>Create item</Button>
				<Button variant="secondary" endIcon={<DownloadIcon />}>
					Export
				</Button>
				<Button variant="bare" iconOnly aria-label="Settings">
					<GearIcon />
				</Button>
				<Button variant="negative" startIcon={<TrashIcon />}>
					Delete
				</Button>
			</div>
		</div>
	);
}
