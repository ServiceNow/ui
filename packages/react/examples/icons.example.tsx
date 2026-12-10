import { Button } from "@servicenow/ui-react/Button";
import {
	ExclamationTriangleIcon,
	MagnifyingGlassIcon,
	PlusIcon,
} from "@servicenow/ui-react/icons";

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
			{/* Beside a label: the label names the button. */}
			<Button variant="secondary" startIcon={<PlusIcon />}>
				Add note
			</Button>

			{/* On its own: the button needs an aria-label. */}
			<Button variant="bare" iconOnly aria-label="Search">
				<MagnifyingGlassIcon />
			</Button>

			{/* Decorative, next to text that says the same thing. */}
			<span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
				<ExclamationTriangleIcon aria-hidden="true" />
				SLA breached
			</span>
		</div>
	);
}
