import { Progress } from "@servicenow/react-components/Progress";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
			<div>
				<label htmlFor="upload">Uploading attachment</label>
				<Progress id="upload" value={62} aria-label="Uploading attachment" />
			</div>

			<Progress value={100} tone="positive" aria-label="Import complete" />
			<Progress value={88} tone="caution" aria-label="Storage used" />
			<Progress value={97} tone="negative" aria-label="SLA elapsed" />

			{/* `value={null}` is the indeterminate state — total unknown. */}
			<Progress value={null} aria-label="Working" />
		</div>
	);
}
