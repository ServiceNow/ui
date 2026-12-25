import { Button } from "@servicenow/ui-react/Button";
import { CursorArrowIcon } from "@servicenow/ui-react/icons";
import {
	SidePanel,
	SidePanelBody,
	SidePanelClose,
	SidePanelEmpty,
	SidePanelHeader,
	SidePanelTitle,
} from "@servicenow/ui-react/SidePanel";
import { useRef, useState } from "react";

const desks = [
	{ id: "A-101", zone: "Quiet zone", monitor: "Dual 27-inch" },
	{ id: "A-102", zone: "Quiet zone", monitor: "Single 24-inch" },
	{ id: "B-201", zone: "Team area", monitor: "Dual 24-inch" },
];

export default function Example() {
	const [selectedId, setSelectedId] = useState<string | null>(null);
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
				minHeight: 320,
				border: "1px solid var(--ds-border-subtle)",
				borderRadius: 12,
				overflow: "hidden",
			}}
		>
			<main style={{ flex: 1, padding: 16, display: "flex", gap: 8 }}>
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
							<p>{selected.zone}</p>
							<p>{selected.monitor}</p>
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
