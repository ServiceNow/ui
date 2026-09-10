import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "./DropdownMenu";

const meta = {
	title: "Components/Primitives/DropdownMenu",
	parameters: { layout: "padded" },
	args: { onOpenChange: fn() },
} satisfies Meta<typeof DropdownMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — items, a shortcut, a separator, and a disabled item
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: (args) => (
		<DropdownMenu {...args}>
			<DropdownMenuTrigger asChild>
				<Button variant="secondary">Actions</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuLabel>My account</DropdownMenuLabel>
				<DropdownMenuItem shortcut="⌘E">Edit</DropdownMenuItem>
				<DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem disabled>Share (unavailable)</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem variant="negative" shortcut="⌘⌫">
					Delete
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Button,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>My account</DropdownMenuLabel>
        <DropdownMenuItem shortcut="⌘E">Edit</DropdownMenuItem>
        <DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Share (unavailable)</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="negative" shortcut="⌘⌫">
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithSubmenu — a nested sub-menu via DropdownMenuSub
 * ───────────────────────────────────────────────────────────────────────── */

export const WithSubmenu: Story = {
	render: (args) => (
		<DropdownMenu {...args}>
			<DropdownMenuTrigger asChild>
				<Button variant="secondary">Options</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem>New file</DropdownMenuItem>
				<DropdownMenuSub>
					<DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuItem>Email</DropdownMenuItem>
						<DropdownMenuItem>Message</DropdownMenuItem>
						<DropdownMenuItem>Copy link</DropdownMenuItem>
					</DropdownMenuSubContent>
				</DropdownMenuSub>
				<DropdownMenuSeparator />
				<DropdownMenuItem variant="negative">Delete</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	),
};

makeLiveEditStory(WithSubmenu, {
	availableImports,
	code: `
import React from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
  Button,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>New file</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Email</DropdownMenuItem>
            <DropdownMenuItem>Message</DropdownMenuItem>
            <DropdownMenuItem>Copy link</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="negative">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * CheckboxesAndRadios — DropdownMenuCheckboxItem + DropdownMenuRadioGroup
 * ───────────────────────────────────────────────────────────────────────── */

export const CheckboxesAndRadios: Story = {
	render: (args) => (
		<DropdownMenu {...args}>
			<DropdownMenuTrigger asChild>
				<Button variant="secondary">View</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuLabel>Panels</DropdownMenuLabel>
				<DropdownMenuCheckboxItem checked>
					Show status bar
				</DropdownMenuCheckboxItem>
				<DropdownMenuCheckboxItem>Show sidebar</DropdownMenuCheckboxItem>
				<DropdownMenuSeparator />
				<DropdownMenuLabel>Sort by</DropdownMenuLabel>
				<DropdownMenuRadioGroup value="name">
					<DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="date">
						Date modified
					</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	),
};

makeLiveEditStory(CheckboxesAndRadios, {
	availableImports,
	code: `
import React from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  Button,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">View</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Panels</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked>
          Show status bar
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem>Show sidebar</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value="name">
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="date">
            Date modified
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
`.trim(),
});
