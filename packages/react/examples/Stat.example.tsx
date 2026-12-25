import { Stat } from "@servicenow/ui-react/Stat";

export default function Example() {
	return (
		<div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
			<Stat tone="positive" value={12} label="available" />
			<Stat tone="accent" value={3} label="booked today" />
			<Stat value={1} label="out of service" />
		</div>
	);
}
