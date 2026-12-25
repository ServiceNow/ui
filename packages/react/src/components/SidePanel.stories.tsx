import { CursorArrowIcon } from "@radix-ui/react-icons";
import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "./Button";
import {
	SidePanel,
	SidePanelBody,
	SidePanelClose,
	SidePanelEmpty,
	SidePanelHeader,
	SidePanelTitle,
} from "./SidePanel";

const meta = {
	title: "Components/Base/SidePanel",
	component: SidePanel,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SidePanel>;

export default meta;

type Story = StoryObj<typeof meta>;

const desks = [
	{ id: "A-101", zone: "Quiet zone", monitor: "Dual 27-inch", booked: false },
	{ id: "A-102", zone: "Quiet zone", monitor: "Single 24-inch", booked: true },
	{ id: "B-201", zone: "Team area", monitor: "Dual 24-inch", booked: false },
	{ id: "B-202", zone: "Team area", monitor: "None", booked: false },
];

function FloorPlan({ initialDesk }: { initialDesk?: string }) {
	const [selectedId, setSelectedId] = useState(initialDesk ?? null);
	const selected = desks.find((desk) => desk.id === selectedId);
	const deskButtons = useRef(new Map<string, HTMLButtonElement>());

	function closePanel() {
		if (selectedId) deskButtons.current.get(selectedId)?.focus();
		setSelectedId(null);
	}

	return (
		<div
			style={{
				display: "flex",
				flexWrap: "wrap",
				minHeight: "100vh",
				background: "var(--ds-bg-page)",
			}}
		>
			<main
				style={{
					flex: 1,
					padding: 24,
					display: "grid",
					gridTemplateColumns: "repeat(2, 120px)",
					alignContent: "start",
					gap: 12,
				}}
			>
				{desks.map((desk) => (
					<Button
						key={desk.id}
						ref={(node) => {
							if (node) deskButtons.current.set(desk.id, node);
							else deskButtons.current.delete(desk.id);
						}}
						variant={desk.id === selectedId ? "primary" : "secondary"}
						aria-pressed={desk.id === selectedId}
						onClick={() => setSelectedId(desk.id)}
					>
						{desk.id}
					</Button>
				))}
			</main>

			<SidePanel aria-label="Desk details">
				{selected ? (
					<>
						<SidePanelHeader>
							<SidePanelTitle>Desk {selected.id}</SidePanelTitle>
							<SidePanelClose onClick={closePanel} />
						</SidePanelHeader>
						<SidePanelBody>
							<p>Zone: {selected.zone}</p>
							<p>Monitor: {selected.monitor}</p>
							<p>{selected.booked ? "Booked today" : "Available today"}</p>
						</SidePanelBody>
					</>
				) : (
					<SidePanelEmpty
						icon={<CursorArrowIcon />}
						title="Select a desk to see its details"
					>
						<p>Pick a desk on the floor plan.</p>
					</SidePanelEmpty>
				)}
			</SidePanel>
		</div>
	);
}

export const Empty: Story = {
	render: () => <FloorPlan />,
};

export const WithSelection: Story = {
	render: () => <FloorPlan initialDesk="A-101" />,
};

export const PageStaysInteractive: Story = {
	tags: ["interaction"],
	render: () => <FloorPlan initialDesk="A-101" />,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "B-201" }));
		await expect(
			canvas.getByRole("heading", { name: "Desk B-201" }),
		).toBeVisible();
		canvas.getByRole("button", { name: "Close" }).focus();
		await userEvent.keyboard("{Enter}");
		await expect(
			canvas.getByText("Select a desk to see its details"),
		).toBeVisible();
		await expect(canvas.getByRole("button", { name: "B-201" })).toHaveFocus();
	},
};
