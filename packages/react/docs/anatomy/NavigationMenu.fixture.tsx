import * as NavigationMenuModule from "../../src/components/NavigationMenu";
import type { AnatomyFixture } from "./types";

const {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} = NavigationMenuModule;

export default {
	module: NavigationMenuModule,
	render: () => (
		<NavigationMenu data-anatomy="NavigationMenu" value="incidents">
			<NavigationMenuList data-anatomy="NavigationMenuList">
				<NavigationMenuItem value="knowledge">
					<NavigationMenuLink href="/kb">Knowledge</NavigationMenuLink>
				</NavigationMenuItem>
				<NavigationMenuItem data-anatomy="NavigationMenuItem" value="incidents">
					<NavigationMenuTrigger data-anatomy="NavigationMenuTrigger">
						Incidents
					</NavigationMenuTrigger>
					<NavigationMenuContent data-anatomy="NavigationMenuContent">
						<NavigationMenuLink data-anatomy="NavigationMenuLink" href="/all">
							All incidents
						</NavigationMenuLink>
						<NavigationMenuLink href="/open">Open incidents</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>
			</NavigationMenuList>
			<NavigationMenuViewport data-anatomy="NavigationMenuViewport" />
		</NavigationMenu>
	),
} satisfies AnatomyFixture;
