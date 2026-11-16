import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import {
	Dialog,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./Dialog";

const meta = {
	title: "Components/Primitives/Dialog",
	parameters: { layout: "padded" },
	args: { onOpenChange: fn() },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — trigger + content with a title, description, and footer
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: (args) => (
		<Dialog {...args}>
			<DialogTrigger asChild>
				<Button>Edit profile</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogTitle>Edit profile</DialogTitle>
				<DialogDescription>
					Make changes to your profile here. Click save when you're done.
				</DialogDescription>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Cancel</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button>Save changes</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Edit profile</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>
          Make changes to your profile here. Click save when you're done.
        </DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save changes</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithoutCloseButton — hides the built-in "X" close affordance, relying
 * entirely on explicit DialogClose actions in the footer
 * ───────────────────────────────────────────────────────────────────────── */

export const WithoutCloseButton: Story = {
	render: (args) => (
		<Dialog {...args}>
			<DialogTrigger asChild>
				<Button variant="negative">Delete account</Button>
			</DialogTrigger>
			<DialogContent hideCloseButton>
				<DialogTitle>Delete account</DialogTitle>
				<DialogDescription>
					This action is permanent and cannot be undone.
				</DialogDescription>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Cancel</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button variant="negative">Delete</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
};

makeLiveEditStory(WithoutCloseButton, {
	availableImports,
	code: `
import React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="negative">Delete account</Button>
      </DialogTrigger>
      <DialogContent hideCloseButton>
        <DialogTitle>Delete account</DialogTitle>
        <DialogDescription>
          This action is permanent and cannot be undone.
        </DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="negative">Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * DefaultOpen — uncontrolled, open on mount via defaultOpen
 * ───────────────────────────────────────────────────────────────────────── */

export const DefaultOpen: Story = {
	render: (args) => (
		<Dialog {...args} defaultOpen>
			<DialogTrigger asChild>
				<Button>Open dialog</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogTitle>Welcome back</DialogTitle>
				<DialogDescription>
					This dialog is open by default via the `defaultOpen` prop.
				</DialogDescription>
				<DialogFooter>
					<DialogClose asChild>
						<Button>Got it</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
};

makeLiveEditStory(DefaultOpen, {
	availableImports,
	code: `
import React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Welcome back</DialogTitle>
        <DialogDescription>
          This dialog is open by default via the \`defaultOpen\` prop.
        </DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Got it</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Sectioned — DialogHeader / DialogBody / DialogFooter: the header and
 * footer stay put while a long body scrolls between them
 * ───────────────────────────────────────────────────────────────────────── */

const TERMS = Array.from(
	{ length: 12 },
	(_, i) =>
		`Clause ${i + 1}. The service is provided as is, and either party may end the agreement with thirty days' written notice.`,
);

export const Sectioned: Story = {
	render: (args) => (
		<Dialog {...args}>
			<DialogTrigger asChild>
				<Button>Review terms</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Terms of service</DialogTitle>
					<DialogDescription>Read and accept to continue.</DialogDescription>
				</DialogHeader>
				<DialogBody>
					{TERMS.map((clause) => (
						<p key={clause}>{clause}</p>
					))}
				</DialogBody>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Decline</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button>Accept</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
};

makeLiveEditStory(Sectioned, {
	availableImports,
	code: `
import React from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@servicenow/nui-react";

const TERMS = Array.from(
  { length: 12 },
  (_, i) =>
    \`Clause \${i + 1}. The service is provided as is, and either party may end the agreement with thirty days' written notice.\`,
);

export default function Story() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Review terms</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Terms of service</DialogTitle>
          <DialogDescription>Read and accept to continue.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {TERMS.map((clause) => (
            <p key={clause}>{clause}</p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Decline</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Accept</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`.trim(),
});

const ACTIVITY = [
	"Assigned to Network",
	"Priority raised to 2",
	"Work note added",
];

export const SideSheet: Story = {
	render: (args) => (
		<Dialog {...args}>
			<DialogTrigger asChild>
				<Button>Activity</Button>
			</DialogTrigger>
			<DialogContent placement="end">
				<DialogHeader>
					<DialogTitle>Activity</DialogTitle>
					<DialogDescription>Changes to INC0010023 today.</DialogDescription>
				</DialogHeader>
				<DialogBody>
					{ACTIVITY.map((entry) => (
						<p key={entry}>{entry}</p>
					))}
				</DialogBody>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="secondary">Close</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	),
};

makeLiveEditStory(SideSheet, {
	availableImports,
	code: `
import React from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@servicenow/nui-react";

const ACTIVITY = ["Assigned to Network", "Priority raised to 2", "Work note added"];

export default function Story() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Activity</Button>
      </DialogTrigger>
      <DialogContent placement="end">
        <DialogHeader>
          <DialogTitle>Activity</DialogTitle>
          <DialogDescription>Changes to INC0010023 today.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {ACTIVITY.map((entry) => (
            <p key={entry}>{entry}</p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
`.trim(),
});
