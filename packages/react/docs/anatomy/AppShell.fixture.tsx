import * as AppShellModule from "../../src/components/AppShell";
import type { AnatomyFixture } from "./types";

const {
	AppShell,
	AppShellContent,
	AppShellMenuButton,
	AppShellNav,
	AppShellNavItem,
	AppShellSidebar,
	AppShellTitle,
	AppShellTopBar,
} = AppShellModule;

export default {
	module: AppShellModule,
	render: () => (
		<AppShell data-anatomy="AppShell">
			<AppShellSidebar data-anatomy="AppShellSidebar">
				<AppShellTitle data-anatomy="AppShellTitle">Hot desking</AppShellTitle>
				<AppShellNav data-anatomy="AppShellNav" aria-label="Main">
					<AppShellNavItem data-anatomy="AppShellNavItem" href="#home" active>
						Home
					</AppShellNavItem>
				</AppShellNav>
			</AppShellSidebar>
			<AppShellTopBar data-anatomy="AppShellTopBar">
				<AppShellMenuButton data-anatomy="AppShellMenuButton" />
			</AppShellTopBar>
			<AppShellContent data-anatomy="AppShellContent">Page</AppShellContent>
		</AppShell>
	),
} satisfies AnatomyFixture;
