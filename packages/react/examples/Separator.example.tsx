import { Separator } from "@servicenow/react-components/Separator";

export default function Example() {
	return (
		<div style={{ maxWidth: 360 }}>
			<h3>Details</h3>
			<p>VPN drops every few minutes from the Munich office.</p>

			{/* Between sections — semantic, so it stays in the accessibility tree. */}
			<Separator />

			<h3>Resolution</h3>
			<p>Replaced the concentrator certificate.</p>

			{/* Inside a row — decorative, so assistive technology skips it. */}
			<div
				style={{
					display: "flex",
					gap: 12,
					alignItems: "center",
					marginTop: 16,
				}}
			>
				<span>Priority 2</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Network</span>
				<Separator orientation="vertical" decorative style={{ height: 16 }} />
				<span>Munich</span>
			</div>
		</div>
	);
}
