import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@servicenow/nui-react";
import type { Day } from "./data";

/** Paired bars per day, drawn with CSS. Hover or focus a day for its numbers. */
export function BarChart({ days }: { days: Day[] }) {
	const max = Math.max(...days.flatMap((d) => [d.opened, d.resolved]));
	return (
		<TooltipProvider delayDuration={100}>
			<figure className="chart">
				<div className="chart-bars">
					{days.map((day) => (
						<Tooltip key={day.label}>
							<TooltipTrigger asChild>
								<button
									type="button"
									className="chart-day"
									aria-label={`${day.label}: ${day.opened} opened, ${day.resolved} resolved`}
								>
									<span
										className="bar opened"
										style={{ height: `${(day.opened / max) * 100}%` }}
									/>
									<span
										className="bar resolved"
										style={{ height: `${(day.resolved / max) * 100}%` }}
									/>
								</button>
							</TooltipTrigger>
							<TooltipContent>
								{day.label}: {day.opened} opened, {day.resolved} resolved
							</TooltipContent>
						</Tooltip>
					))}
				</div>
				<div className="chart-axis" aria-hidden="true">
					<span>{days[0]?.label}</span>
					<span>{days.at(-1)?.label}</span>
				</div>
				<figcaption className="chart-legend">
					<span className="swatch opened" /> Opened
					<span className="swatch resolved" /> Resolved
				</figcaption>
			</figure>
		</TooltipProvider>
	);
}
