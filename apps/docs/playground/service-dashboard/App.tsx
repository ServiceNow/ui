import {
	Card,
	CardBody,
	CardHeader,
	CardTitle,
	Heading,
	NotificationMessage,
	Progress,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	ToggleGroup,
	ToggleGroupItem,
} from "@servicenow/nui-react";
import { useState } from "react";
import { BarChart } from "./BarChart";
import { load, type Range } from "./data";
import { KpiCard } from "./KpiCard";
import "./styles.css";

export default function App() {
	const [range, setRange] = useState<Range>("7d");
	const { trend, kpis, slas } = load(range);
	const breaching = slas.filter((s) => s.elapsed >= 90);

	return (
		<div className="dashboard">
			<header className="dashboard-header">
				<Heading level={1}>Service desk</Heading>
				<ToggleGroup
					type="single"
					aria-label="Time range"
					value={range}
					onValueChange={(next) => next && setRange(next as Range)}
				>
					<ToggleGroupItem value="7d">7 days</ToggleGroupItem>
					<ToggleGroupItem value="30d">30 days</ToggleGroupItem>
					<ToggleGroupItem value="90d">90 days</ToggleGroupItem>
				</ToggleGroup>
			</header>

			{breaching.length > 0 && (
				<NotificationMessage level="negative">
					{breaching.length} incident{breaching.length === 1 ? " is" : "s are"}{" "}
					about to breach SLA.
				</NotificationMessage>
			)}

			<div className="kpis">
				{kpis.map((kpi) => (
					<KpiCard key={kpi.label} kpi={kpi} />
				))}
			</div>

			<Tabs defaultValue="volume">
				<TabsList>
					<TabsTrigger value="volume">Volume</TabsTrigger>
					<TabsTrigger value="sla">SLAs at risk</TabsTrigger>
				</TabsList>
				<TabsContent value="volume">
					<Card>
						<CardHeader>
							<CardTitle>Opened vs. resolved</CardTitle>
						</CardHeader>
						<CardBody>
							<BarChart days={trend} />
						</CardBody>
					</Card>
				</TabsContent>
				<TabsContent value="sla">
					<Card>
						<CardBody>
							<ul className="slas">
								{slas.map((sla) => (
									<li key={sla.name}>
										<span>{sla.name}</span>
										<Progress
											value={sla.elapsed}
											aria-label={sla.name}
											tone={
												sla.elapsed >= 90
													? "negative"
													: sla.elapsed >= 75
														? "caution"
														: "positive"
											}
										/>
										<span className="sla-pct">{sla.elapsed}%</span>
									</li>
								))}
							</ul>
						</CardBody>
					</Card>
				</TabsContent>
			</Tabs>
		</div>
	);
}
