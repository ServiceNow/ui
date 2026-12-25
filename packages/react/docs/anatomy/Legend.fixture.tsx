import * as LegendModule from "../../src/components/Legend";
import type { AnatomyFixture } from "./types";

const { Legend, LegendItem } = LegendModule;

export default {
	module: LegendModule,
	render: () => (
		<Legend data-anatomy="Legend" aria-label="Desk status">
			<LegendItem data-anatomy="LegendItem" color="var(--ds-color-positive-7)">
				Available
			</LegendItem>
			<LegendItem color="var(--ds-color-negative-7)">Booked</LegendItem>
			<LegendItem color="var(--ds-color-accent-5)">Mine</LegendItem>
		</Legend>
	),
} satisfies AnatomyFixture;
