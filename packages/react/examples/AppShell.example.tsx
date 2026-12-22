import {
	AppShell,
	AppShellContent,
	AppShellMenuButton,
	AppShellNav,
	AppShellNavItem,
	AppShellSidebar,
	AppShellTitle,
	AppShellTopBar,
} from "@servicenow/ui-react/AppShell";
import { Avatar } from "@servicenow/ui-react/Avatar";
import { Heading } from "@servicenow/ui-react/Heading";
import { CalendarIcon, GearIcon, HomeIcon } from "@servicenow/ui-react/icons";
import { useState } from "react";

const pages = [
	{ id: "home", label: "Home", icon: <HomeIcon /> },
	{ id: "bookings", label: "My bookings", icon: <CalendarIcon /> },
	{ id: "admin", label: "Administration", icon: <GearIcon /> },
];

export default function Example() {
	const [current, setCurrent] = useState("home");
	const currentPage = pages.find((page) => page.id === current);

	return (
		<div style={{ height: 400, border: "1px solid var(--ds-border-subtle)" }}>
			<AppShell>
				<AppShellSidebar>
					<AppShellTitle>Hot desking</AppShellTitle>
					<AppShellNav aria-label="Main">
						{pages.map((page) => (
							<AppShellNavItem
								key={page.id}
								href={`#${page.id}`}
								icon={page.icon}
								active={page.id === current}
								onClick={(event) => {
									event.preventDefault();
									setCurrent(page.id);
								}}
							>
								{page.label}
							</AppShellNavItem>
						))}
					</AppShellNav>
				</AppShellSidebar>
				<AppShellTopBar>
					<AppShellMenuButton />
					<span>Building 4</span>
					<Avatar
						fallback="AT"
						size="sm"
						style={{ marginInlineStart: "auto" }}
					/>
				</AppShellTopBar>
				<AppShellContent>
					<Heading level={1}>{currentPage?.label}</Heading>
					<p>The content of the {currentPage?.label} page.</p>
				</AppShellContent>
			</AppShell>
		</div>
	);
}
