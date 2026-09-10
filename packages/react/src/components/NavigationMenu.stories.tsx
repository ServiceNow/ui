import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import {
	NavigationMenu,
	NavigationMenuContent,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuList,
	NavigationMenuTrigger,
	NavigationMenuViewport,
} from "./NavigationMenu";

const meta = {
	title: "Components/Primitives/NavigationMenu",
	parameters: { layout: "padded" },
} satisfies Meta<typeof NavigationMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — a dropdown item with a content panel, plus a plain link item
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	render: () => (
		<NavigationMenu>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Products</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="#overview">Overview</NavigationMenuLink>
						<NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
						<NavigationMenuLink href="#docs">Documentation</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuLink href="#about">About</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>
			<NavigationMenuViewport />
		</NavigationMenu>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuViewport,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#overview">Overview</NavigationMenuLink>
            <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
            <NavigationMenuLink href="#docs">Documentation</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#about">About</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuViewport />
    </NavigationMenu>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * MultipleMenus — two independent dropdown triggers, each with its own panel
 * ───────────────────────────────────────────────────────────────────────── */

export const MultipleMenus: Story = {
	render: () => (
		<NavigationMenu>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Products</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="#analytics">Analytics</NavigationMenuLink>
						<NavigationMenuLink href="#automation">
							Automation
						</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Company</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="#careers">Careers</NavigationMenuLink>
						<NavigationMenuLink href="#contact">Contact</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>
			<NavigationMenuViewport />
		</NavigationMenu>
	),
};

makeLiveEditStory(MultipleMenus, {
	availableImports,
	code: `
import React from "react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuViewport,
} from "@servicenow/react-components";

export default function Story() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#analytics">Analytics</NavigationMenuLink>
            <NavigationMenuLink href="#automation">
              Automation
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Company</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#careers">Careers</NavigationMenuLink>
            <NavigationMenuLink href="#contact">Contact</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuViewport />
    </NavigationMenu>
  );
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * WithoutSharedViewport — each Content panel positions itself directly
 * below its own trigger, rather than a single shared panel below the whole
 * bar. Omit <NavigationMenuViewport /> entirely for this pattern.
 * ───────────────────────────────────────────────────────────────────────── */

export const WithoutSharedViewport: Story = {
	render: () => (
		<NavigationMenu>
			<NavigationMenuList>
				<NavigationMenuItem>
					<NavigationMenuLink href="#home">Home</NavigationMenuLink>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Items</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="#all">All · 142</NavigationMenuLink>
						<NavigationMenuLink href="#urgent">Urgent · 4</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuTrigger>People</NavigationMenuTrigger>
					<NavigationMenuContent>
						<NavigationMenuLink href="#directory">Directory</NavigationMenuLink>
						<NavigationMenuLink href="#teams">Teams</NavigationMenuLink>
					</NavigationMenuContent>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuLink href="#profile">Profile</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenuList>
		</NavigationMenu>
	),
};

makeLiveEditStory(WithoutSharedViewport, {
	availableImports,
	code: `
import React from "react";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
} from "@servicenow/react-components";

// No <NavigationMenuViewport /> — each Content panel positions itself
// below its own trigger instead of sharing one animated panel.
export default function Story() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink href="#home">Home</NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Items</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#all">All · 142</NavigationMenuLink>
            <NavigationMenuLink href="#urgent">Urgent · 4</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>People</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#directory">Directory</NavigationMenuLink>
            <NavigationMenuLink href="#teams">Teams</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#profile">Profile</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
`.trim(),
});
