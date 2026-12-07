import { Progress } from "@servicenow/ui-react/Progress";
import { useEffect, useState } from "react";

export default function Example() {
	// Stands in for real upload progress: climbs, then starts over.
	const [uploaded, setUploaded] = useState(10);
	useEffect(() => {
		const id = setInterval(
			() => setUploaded((v) => (v >= 100 ? 0 : Math.min(v + 7, 100))),
			800,
		);
		return () => clearInterval(id);
	}, []);

	return (
		<div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 480 }}>
			<div>
				{/* The name stays fixed; the changing percentage sits outside it. */}
				<div style={{ display: "flex", justifyContent: "space-between" }}>
					<span id="upload-label">Uploading attachment</span>
					<span>{uploaded}%</span>
				</div>
				<Progress value={uploaded} aria-labelledby="upload-label" />
			</div>

			<Progress value={100} tone="positive" aria-label="Import complete" />
			<Progress value={88} tone="caution" aria-label="Storage used" />
			<Progress value={97} tone="negative" aria-label="SLA elapsed" />

			{/* `value={null}` is the indeterminate state, total unknown. */}
			<Progress value={null} aria-label="Working" />
		</div>
	);
}
