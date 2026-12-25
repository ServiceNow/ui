import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, screen, userEvent, within } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import {
	NotificationMessage,
	NotificationStack,
	type NotificationToastPosition,
} from "./NotificationMessage";

const meta = {
	title: "Components/Base/NotificationMessage",
	component: NotificationMessage,
	parameters: { layout: "padded" },
} satisfies Meta<typeof NotificationMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Neutral: Story = {
	args: { children: "Linked tasks were reassigned." },
};

makeLiveEditStory(Neutral, {
	availableImports,
	code: `
import React from "react";
import { NotificationMessage } from "@servicenow/ui-react";

export default function Story() {
  return <NotificationMessage>Linked tasks were reassigned.</NotificationMessage>;
}
`.trim(),
});

export const Caution: Story = {
	args: { level: "caution", children: "Two attachments were skipped." },
};

export const NegativeLevel: Story = {
	name: "Negative",
	args: {
		level: "negative",
		children: "This claim is locked and may not be saved.",
	},
};

export const Dismissable: Story = {
	args: {
		children: "Closing this reports it; removing it is the caller's job.",
		onDismiss: () => {},
	},
};

/** Every level side by side, so the colours can be compared at a glance. */
export const AllLevels: Story = {
	render: () => (
		<NotificationStack>
			<NotificationMessage>Linked tasks were reassigned.</NotificationMessage>
			<NotificationMessage level="caution">
				Two attachments were skipped.
			</NotificationMessage>
			<NotificationMessage level="negative">
				This claim is locked and may not be saved.
			</NotificationMessage>
		</NotificationStack>
	),
};

/**
 * The floating stack: the last child is in front, the ones behind show as a
 * sliver. Closing the front card brings the next one forward.
 */
export const ToastStack: Story = {
	render: () => {
		const [notes, setNotes] = useState([
			{ id: 1, text: "Oldest — furthest back." },
			{ id: 2, text: "Second." },
			{ id: 3, text: "Newest — in front." },
		]);
		return (
			<>
				<p>Close the front card to bring the next one forward.</p>
				<NotificationStack placement="toast">
					{notes.map((note) => (
						<NotificationMessage
							key={note.id}
							onDismiss={() =>
								setNotes((prev) => prev.filter((n) => n.id !== note.id))
							}
						>
							{note.text}
						</NotificationMessage>
					))}
				</NotificationStack>
			</>
		);
	},
};

const toastPositions: NotificationToastPosition[] = [
	"top-start",
	"top",
	"top-end",
	"bottom-start",
	"bottom",
	"bottom-end",
];

/** `position` picks the edge and side a toast stack floats at. */
export const ToastPositions: Story = {
	render: () => (
		<>
			{toastPositions.map((position) => (
				<NotificationStack key={position} placement="toast" position={position}>
					<NotificationMessage>position="{position}"</NotificationMessage>
				</NotificationStack>
			))}
		</>
	),
};

/** `action` puts a control, such as Undo, next to the close button. */
export const ToastWithUndo: Story = {
	render: () => {
		const [booked, setBooked] = useState(true);
		const [shown, setShown] = useState(true);
		return (
			<>
				<p>Desk 2-14 is {booked ? "booked" : "free"}.</p>
				<NotificationStack placement="toast" position="bottom">
					{shown && (
						<NotificationMessage
							action={
								<Button
									size="sm"
									variant="secondary"
									onClick={() => {
										setBooked(false);
										setShown(false);
									}}
								>
									Undo
								</Button>
							}
							onDismiss={() => setShown(false)}
						>
							Desk 2-14 booked for Tue 18 Nov.
						</NotificationMessage>
					)}
				</NotificationStack>
			</>
		);
	},
};

export const BottomStackInteraction: Story = {
	name: "Bottom stack (interaction)",
	tags: ["!dev", "interaction"],
	render: () => (
		<NotificationStack placement="toast" position="bottom-end">
			<NotificationMessage heading="Older" detail="A second line.">
				A taller message behind the front one.
			</NotificationMessage>
			<NotificationMessage>Newest.</NotificationMessage>
		</NotificationStack>
	),
	play: async () => {
		const [older, newest] = screen.getAllByRole("status");
		await Promise.all(
			[older, newest]
				.flatMap((card) => card.getAnimations())
				.map((animation) => animation.finished),
		);
		const front = newest.getBoundingClientRect();
		const behind = older.getBoundingClientRect();
		await expect(window.innerHeight - front.bottom).toBeCloseTo(16, 0);
		await expect(window.innerWidth - front.right).toBeCloseTo(16, 0);
		await expect(front.top - behind.top).toBeGreaterThan(0);
		await expect(front.top - behind.top).toBeLessThan(16);
	},
};

export const TallBottomStackInteraction: Story = {
	name: "Tall bottom stack (interaction)",
	tags: ["!dev", "interaction"],
	render: () => (
		<NotificationStack placement="toast" position="bottom">
			<NotificationMessage>Older.</NotificationMessage>
			<NotificationMessage detail={Array(14).fill("Detail line.").join("\n")}>
				Newest.
			</NotificationMessage>
		</NotificationStack>
	),
	play: async () => {
		const [older, newest] = screen.getAllByRole("status");
		await Promise.all(
			[older, newest]
				.flatMap((card) => card.getAnimations())
				.map((animation) => animation.finished),
		);
		const front = newest.getBoundingClientRect();
		const behind = older.getBoundingClientRect();
		await expect(front.height).toBeGreaterThan(200);
		await expect(front.top - behind.top).toBeCloseTo(8, 0);
	},
};

export const LongTextInteraction: Story = {
	name: "Long unbroken text keeps the controls visible (interaction)",
	tags: ["!dev", "interaction"],
	render: () => (
		<div style={{ width: 280 }}>
			<NotificationMessage
				action={
					<Button size="sm" variant="secondary">
						Undo
					</Button>
				}
				onDismiss={() => {}}
			>
				Uploaded quarterly_facilities_occupancy_report_north_campus_final.xlsx
			</NotificationMessage>
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const card = canvas.getByRole("status").getBoundingClientRect();
		for (const name of ["Undo", "Dismiss message"]) {
			const control = canvas.getByRole("button", { name });
			await expect(control.getBoundingClientRect().right).toBeLessThanOrEqual(
				card.right,
			);
		}
	},
};

export const DismissInteraction: Story = {
	...ToastStack,
	name: "Dismiss (interaction)",
	tags: ["!dev", "interaction"],
	play: async ({ canvasElement }) => {
		const user = userEvent.setup();
		// Queried through `screen`, not the canvas: a toast stack is portaled to
		// <body>, so it sits outside the story root.
		const closeButtons = () =>
			screen.getAllByRole("button", { name: "Dismiss message" });
		await expect(closeButtons()).toHaveLength(3);

		// The front card is the last in the DOM, so it is the last close button.
		const buttons = closeButtons();
		await user.click(buttons[buttons.length - 1]);
		await expect(
			screen.queryByText("Newest — in front."),
		).not.toBeInTheDocument();

		// The ones behind survive, and the stack is still outside the canvas.
		await expect(screen.getByText("Second.")).toBeInTheDocument();
		await expect(
			within(canvasElement).queryByText("Second."),
		).not.toBeInTheDocument();
	},
};

/**
 * `autoDismiss` closes the toast on its own after 5 seconds; the bar along the
 * bottom shows the time left. Hovering it or tabbing into it pauses the count.
 */
export const AutoDismiss: Story = {
	render: () => {
		const [shown, setShown] = useState(true);
		return (
			<>
				<Button onClick={() => setShown(true)} disabled={shown}>
					Show toast
				</Button>
				<NotificationStack placement="toast">
					{shown && (
						<NotificationMessage
							heading="Saved"
							autoDismiss={5000}
							onDismiss={() => setShown(false)}
						>
							Your changes to INC0010001 were saved.
						</NotificationMessage>
					)}
				</NotificationStack>
			</>
		);
	},
};

makeLiveEditStory(AutoDismiss, {
	availableImports,
	code: `
import React, { useState } from "react";
import {
  Button,
  NotificationMessage,
  NotificationStack,
} from "@servicenow/ui-react";

export default function Story() {
  const [shown, setShown] = useState(true);
  return (
    <>
      <Button onClick={() => setShown(true)} disabled={shown}>
        Show toast
      </Button>
      <NotificationStack placement="toast">
        {shown && (
          <NotificationMessage
            heading="Saved"
            autoDismiss={5000}
            onDismiss={() => setShown(false)}
          >
            Your changes to INC0010001 were saved.
          </NotificationMessage>
        )}
      </NotificationStack>
    </>
  );
}
`.trim(),
});
