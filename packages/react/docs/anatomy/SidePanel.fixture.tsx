import * as SidePanelModule from "../../src/components/SidePanel";
import type { AnatomyFixture } from "./types";

const {
	SidePanel,
	SidePanelBody,
	SidePanelClose,
	SidePanelEmpty,
	SidePanelHeader,
	SidePanelTitle,
} = SidePanelModule;

export default {
	module: SidePanelModule,
	render: () => (
		<SidePanel data-anatomy="SidePanel" aria-label="Desk details">
			<SidePanelHeader data-anatomy="SidePanelHeader">
				<SidePanelTitle data-anatomy="SidePanelTitle">
					Desk A-101
				</SidePanelTitle>
				<SidePanelClose data-anatomy="SidePanelClose" />
			</SidePanelHeader>
			<SidePanelBody data-anatomy="SidePanelBody">Quiet zone</SidePanelBody>
			<SidePanelEmpty
				data-anatomy="SidePanelEmpty"
				title="Select a desk to see its details"
			/>
		</SidePanel>
	),
} satisfies AnatomyFixture;
