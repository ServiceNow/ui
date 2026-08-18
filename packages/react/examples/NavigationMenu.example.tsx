import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "@servicenow/react-components/NavigationMenu";

export default function Example() {
	return (
		<NavigationMenu>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Incidents</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/incident_list.do">
							All incidents
						</NavigationMenuLink>
						<NavigationMenuLink href="/incident_list.do?sysparm_query=active=true">
							Open incidents
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				<NavigationMenuItem>
					<NavigationMenuTrigger>Requests</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="/sc_request_list.do">
							My requests
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>

				{/* A plain link needs no trigger or content. */}
				<NavigationMenuItem>
					<NavigationMenuLink href="/kb_view.do">Knowledge</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>

			{/* Where the open panel renders. Omit it and panels render in place. */}
			<NavigationMenuViewport />
		</NavigationMenu>
	);
}
