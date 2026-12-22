import * as DescriptionListModule from "../../src/components/DescriptionList";
import type { AnatomyFixture } from "./types";

const { DescriptionList, DescriptionListItem } = DescriptionListModule;

export default {
	module: DescriptionListModule,
	render: () => (
		<DescriptionList data-anatomy="DescriptionList">
			<DescriptionListItem data-anatomy="DescriptionListItem" label="Floor">
				2
			</DescriptionListItem>
			<DescriptionListItem label="Zone">North</DescriptionListItem>
		</DescriptionList>
	),
} satisfies AnatomyFixture;
