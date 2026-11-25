import { Badge, Card, CardBody } from "@servicenow/nui-react";
import { ArrowDownIcon, ArrowUpIcon } from "@servicenow/nui-react/icons";
import type { Kpi } from "./data";

export function KpiCard({ kpi }: { kpi: Kpi }) {
	const up = kpi.change >= 0;
	const good = up === kpi.higherIsBetter;
	return (
		<Card>
			<CardBody>
				<div className="kpi-label">{kpi.label}</div>
				<div className="kpi-value">
					{kpi.value.toLocaleString()}
					{kpi.unit && <span className="kpi-unit"> {kpi.unit}</span>}
				</div>
				<Badge tone={good ? "positive" : "negative"}>
					{up ? (
						<ArrowUpIcon role="img" aria-label="Up" />
					) : (
						<ArrowDownIcon role="img" aria-label="Down" />
					)}
					{Math.abs(kpi.change)}% vs. last period
				</Badge>
			</CardBody>
		</Card>
	);
}
