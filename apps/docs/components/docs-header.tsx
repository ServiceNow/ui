"use client";

import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { useNotebookLayout } from "fumadocs-ui/layouts/notebook";
import { SidebarCollapseTrigger } from "fumadocs-ui/layouts/notebook/slots/sidebar";
import { LinkItem, type LinkItemType } from "fumadocs-ui/layouts/shared";
import type { ComponentProps } from "react";
import { SidebarIcon } from "@/components/icons";

function isSecondary(item: LinkItemType) {
	if ("secondary" in item && item.secondary != null) return item.secondary;
	return item.type === "icon";
}

/** The docs navbar, laid out like the home page's, with a sidebar toggle first. */
export function DocsHeader(props: ComponentProps<"header">) {
	const { navItems, slots } = useNotebookLayout();
	const { collapsed } = slots.sidebar.useSidebar();

	return (
		<header
			id="nd-subnav"
			{...props}
			className="sticky top-(--fd-docs-row-1) z-30 h-14 border-b bg-fd-background/80 backdrop-blur-lg [grid-area:header] layout:[--fd-header-height:--spacing(14)]"
		>
			<div className="flex h-full items-center px-4 sm:px-6">
				<SidebarCollapseTrigger
					aria-label="Sidebar"
					aria-expanded={!collapsed}
					className={buttonVariants({
						variant: "ghost",
						size: "icon-sm",
						className: "me-3 size-8 text-fd-muted-foreground max-md:hidden",
					})}
				>
					<SidebarIcon />
				</SidebarCollapseTrigger>
				{slots.navTitle && (
					<slots.navTitle className="inline-flex items-center gap-2.5 font-semibold" />
				)}
				<ul className="flex items-center gap-2 px-6 max-lg:hidden">
					{navItems
						.filter((item) => !isSecondary(item))
						.map((item, i) => (
							<li key={i}>
								<NavLink item={item} />
							</li>
						))}
				</ul>
				<div className="flex flex-1 items-center justify-end gap-1.5 max-lg:hidden">
					{slots.searchTrigger && (
						<slots.searchTrigger.full
							hideIfDisabled
							className="w-full max-w-[240px] rounded-full ps-2.5"
						/>
					)}
					{slots.themeSwitch && <slots.themeSwitch />}
					<ul className="flex items-center gap-2">
						{navItems.filter(isSecondary).map((item, i) => (
							<li
								key={i}
								className={
									item.type === "icon"
										? "flex -mx-1 first:ms-0 last:me-0"
										: "flex"
								}
							>
								<NavLink item={item} />
							</li>
						))}
					</ul>
				</div>
				<div className="ms-auto -me-1.5 flex items-center lg:hidden">
					{slots.searchTrigger && (
						<slots.searchTrigger.sm hideIfDisabled className="p-2" />
					)}
					{/* Phones get it in the menu. */}
					{slots.themeSwitch && <slots.themeSwitch className="max-md:hidden" />}
					<slots.sidebar.trigger
						aria-label="Open menu"
						className={buttonVariants({
							variant: "ghost",
							size: "icon-sm",
							className: "md:hidden",
						})}
					>
						<SidebarIcon />
					</slots.sidebar.trigger>
				</div>
			</div>
		</header>
	);
}

function NavLink({ item }: { item: LinkItemType }) {
	if (item.type === "custom") return item.children;
	if (item.type === "menu") return null;
	if (item.type === "icon") {
		return (
			<LinkItem
				item={item}
				aria-label={item.label}
				className="inline-flex items-center justify-center rounded-md p-1.5 text-sm font-medium transition-colors duration-100 hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring [&_svg]:size-5"
			>
				{item.icon}
			</LinkItem>
		);
	}
	return (
		<LinkItem
			item={item}
			className="inline-flex items-center gap-1 p-2 text-sm text-fd-muted-foreground transition-colors hover:text-fd-accent-foreground data-[active=true]:text-fd-primary [&_svg]:size-4"
		>
			{item.text}
		</LinkItem>
	);
}
