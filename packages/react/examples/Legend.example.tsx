import { Legend, LegendItem } from "@servicenow/ui-react/Legend";

export default function Example() {
	return (
		<div style={{ display: "grid", gap: 24, maxWidth: 480 }}>
			<Legend aria-label="Desk status">
				<LegendItem color="var(--ds-color-positive-7)">Available</LegendItem>
				<LegendItem color="var(--ds-color-negative-7)">Booked</LegendItem>
				<LegendItem color="var(--ds-color-accent-5)">Mine</LegendItem>
				<LegendItem color="var(--ds-color-neutral-5)">
					Out of service
				</LegendItem>
			</Legend>

			{/* A column suits a legend beside a chart. */}
			<Legend orientation="vertical" aria-label="Incidents by priority">
				<LegendItem color="var(--ds-color-negative-7)">1 - Critical</LegendItem>
				<LegendItem color="var(--ds-color-caution-7)">2 - High</LegendItem>
				<LegendItem color="var(--ds-color-accent-5)">3 - Moderate</LegendItem>
				<LegendItem color="var(--ds-color-neutral-5)">4 - Low</LegendItem>
			</Legend>
		</div>
	);
}
