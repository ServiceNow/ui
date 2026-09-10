import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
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
} from "@servicenow/react-components";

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
} from "@servicenow/react-components";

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
} from "@servicenow/react-components";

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
