import {
	CalendarIcon,
	GearIcon,
	HomeIcon,
	PersonIcon,
} from "@radix-ui/react-icons";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
	AppShell,
	AppShellContent,
	AppShellMenuButton,
	AppShellNav,
	AppShellNavItem,
	AppShellSidebar,
	AppShellTitle,
	AppShellTopBar,
} from "./AppShell";
import { Avatar } from "./Avatar";
import { Card, CardBody, CardHeader, CardTitle } from "./Card";
import { Heading } from "./Heading";

const meta = {
	title: "Components/Base/AppShell",
	component: AppShell,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AppShell>;

export default meta;

type Story = StoryObj<typeof meta>;

const pages = [
	{ id: "home", label: "Home", icon: <HomeIcon /> },
	{ id: "bookings", label: "My bookings", icon: <CalendarIcon /> },
	{ id: "people", label: "Find a colleague", icon: <PersonIcon /> },
	{ id: "admin", label: "Administration", icon: <GearIcon /> },
];

function HotDesking({ width }: { width?: number }) {
	const [current, setCurrent] = useState("home");
	const currentPage = pages.find((page) => page.id === current);

	return (
		<div style={{ height: "100vh", width }}>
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
					<span>Building 4, floor 2</span>
					<Avatar
						fallback="AT"
						size="sm"
						style={{ marginInlineStart: "auto" }}
					/>
				</AppShellTopBar>
				<AppShellContent>
					<Heading level={1}>{currentPage?.label}</Heading>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
							gap: 16,
							marginTop: 16,
						}}
					>
						{["Today", "Tomorrow", "This week"].map((title) => (
							<Card key={title}>
								<CardHeader>
									<CardTitle>{title}</CardTitle>
								</CardHeader>
								<CardBody>12 desks available</CardBody>
							</Card>
						))}
					</div>
				</AppShellContent>
			</AppShell>
		</div>
	);
}

export const Default: Story = {
	render: () => <HotDesking />,
};

export const Narrow: Story = {
	tags: ["interaction"],
	render: () => <HotDesking width={375} />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const menu = canvas.getByRole("button", { name: "Menu" });
		await userEvent.click(menu);
		await expect(menu).toHaveAttribute("aria-expanded", "true");
		await userEvent.click(canvas.getByRole("link", { name: "My bookings" }));
		await expect(menu).toHaveAttribute("aria-expanded", "false");
		await expect(menu).toHaveFocus();
		await expect(
			canvas.getByRole("heading", { level: 1, name: "My bookings" }),
		).toBeVisible();
	},
};

export const ResizeKeepsFocus: Story = {
	name: "Resizing moves focus to a visible control (interaction)",
	tags: ["!dev", "interaction"],
	render: () => (
		<div data-testid="resizable">
			<HotDesking />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const resizable = canvas.getByTestId("resizable");
		const menu = canvasElement.querySelector(".ds-app-shell__menu-button");
		await expect(menu).not.toBeNull();
		resizable.style.width = "1024px";
		const link = canvas.getByRole("link", { name: "My bookings" });
		link.focus();
		await expect(link).toHaveFocus();

		resizable.style.width = "375px";
		await waitFor(() => expect(menu).toHaveFocus());

		resizable.style.width = "1024px";
		await waitFor(() =>
			expect(link.closest(".ds-app-shell__sidebar")).toHaveFocus(),
		);
	},
};
