import { PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { Button } from "@servicenow/react-components/Button";

export default function Example() {
	return (
		<div style={{ display: "flex", gap: 8, alignItems: "center" }}>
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
	);
}
