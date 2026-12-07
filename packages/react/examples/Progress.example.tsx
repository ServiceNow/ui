import { Button } from "@servicenow/ui-react/Button";
import { Progress } from "@servicenow/ui-react/Progress";
import { useEffect, useState } from "react";

export default function Example() {
	// Stands in for a real upload: starts on click and stops at 100%, so
	// nothing on the page updates unless the user asked for it.
	const [uploaded, setUploaded] = useState(0);
	const [started, setStarted] = useState(false);
	const uploading = started && uploaded < 100;
	useEffect(() => {
		if (!uploading) return;
		const id = setInterval(() => setUploaded((v) => Math.min(v + 7, 100)), 800);
		return () => clearInterval(id);
	}, [uploading]);

	function startUpload() {
		setUploaded(0);
		setStarted(true);
	}

	return (
		<div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 480 }}>
			<div>
				{/* The name stays fixed; the changing percentage sits outside it. */}
				<div style={{ display: "flex", justifyContent: "space-between" }}>
					<span id="upload-label">Attachment upload</span>
					<span>{uploaded}%</span>
				</div>
				<Progress value={uploaded} aria-labelledby="upload-label" />
				<Button
					size="sm"
					variant="secondary"
					onClick={startUpload}
					style={{ marginTop: 8 }}
				>
					{uploaded === 100 ? "Upload again" : "Upload attachment"}
				</Button>
			</div>

			<Progress value={100} tone="positive" aria-label="Import complete" />
			<Progress value={88} tone="caution" aria-label="Storage used" />
			<Progress value={97} tone="negative" aria-label="SLA elapsed" />

			{/* `value={null}` is the indeterminate state, total unknown. */}
			<Progress value={null} aria-label="Working" />
		</div>
	);
}
