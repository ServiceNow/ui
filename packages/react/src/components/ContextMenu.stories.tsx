import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "./ContextMenu";

const meta = {
	title: "Components/Primitives/ContextMenu",
	parameters: { layout: "padded" },
	args: { onOpenChange: fn() },
} satisfies Meta<typeof ContextMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — items, a shortcut, a separator, and a disabled item
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: (args) => (
		<ContextMenu {...args}>
			<ContextMenuTrigger className="ds-panel" style={{ padding: 32 }}>
				Right-click here
			</ContextMenuTrigger>
			<ContextMenuContent>
				<ContextMenuLabel>Actions</ContextMenuLabel>
				<ContextMenuItem shortcut="⌘C">Copy</ContextMenuItem>
				<ContextMenuItem shortcut="⌘V">Paste</ContextMenuItem>
				<ContextMenuSeparator />
				<ContextMenuItem disabled>Paste as plain text</ContextMenuItem>
				<ContextMenuSeparator />
				<ContextMenuItem variant="negative" shortcut="⌘⌫">
					Delete
				</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuLabel,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="ds-panel" style={{ padding: 32 }}>
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>Actions</ContextMenuLabel>
        <ContextMenuItem shortcut="⌘C">Copy</ContextMenuItem>
        <ContextMenuItem shortcut="⌘V">Paste</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem disabled>Paste as plain text</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="negative" shortcut="⌘⌫">
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithSubmenu — a nested sub-menu via ContextMenuSub
 * ───────────────────────────────────────────────────────────────────────── */

export const WithSubmenu: Story = {
	render: (args) => (
		<ContextMenu {...args}>
			<ContextMenuTrigger className="ds-panel" style={{ padding: 32 }}>
				Right-click for more options
			</ContextMenuTrigger>
			<ContextMenuContent>
				<ContextMenuItem>Back</ContextMenuItem>
				<ContextMenuItem>Reload</ContextMenuItem>
				<ContextMenuSub>
					<ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem>Email</ContextMenuItem>
						<ContextMenuItem>Message</ContextMenuItem>
						<ContextMenuItem>Copy link</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>
			</ContextMenuContent>
		</ContextMenu>
	),
};

makeLiveEditStory(WithSubmenu, {
	availableImports,
	code: `
import React from "react";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="ds-panel" style={{ padding: 32 }}>
        Right-click for more options
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Back</ContextMenuItem>
        <ContextMenuItem>Reload</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Share</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuItem>Email</ContextMenuItem>
            <ContextMenuItem>Message</ContextMenuItem>
            <ContextMenuItem>Copy link</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}
`.trim(),
});
