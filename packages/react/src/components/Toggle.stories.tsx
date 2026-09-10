import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./Toggle";

const meta = {
	title: "Components/Primitives/Toggle",
	component: Toggle,
	parameters: { layout: "centered" },
	argTypes: { onPressedChange: { action: "pressedChange" } },
	args: { onPressedChange: fn() },
} satisfies Meta<typeof Toggle>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

/* ─────────────────────────────────────────────────────────────────────────
 * Default — unpressed
 * ───────────────────────────────────────────────────────────────────────── */

export const Default: Story = {
	args: { children: "Bold" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Toggle } from "@servicenow/react-components";

export default function Story() {
  return <Toggle>Bold</Toggle>;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Pressed — starts pressed (uncontrolled)
 * ───────────────────────────────────────────────────────────────────────── */

export const Pressed: Story = {
	args: { defaultPressed: true, children: "Bold" },
};

makeLiveEditStory(Pressed, {
	availableImports,
	code: `
import React from "react";
import { Toggle } from "@servicenow/react-components";

export default function Story() {
  return <Toggle defaultPressed>Bold</Toggle>;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Disabled — non-interactive
 * ───────────────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
	args: { disabled: true, children: "Bold" },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Toggle } from "@servicenow/react-components";

export default function Story() {
  return <Toggle disabled>Bold</Toggle>;
}
`.trim(),
});

/* ─────────────────────────────────────────────────────────────────────────
 * Group — Toggle's single-select sibling, ToggleGroup + ToggleGroupItem,
 * exported from the same module for building a text-alignment style toolbar.
 * ───────────────────────────────────────────────────────────────────────── */

export const Group: Story = {
	render: () => (
		<ToggleGroup type="single" defaultValue="left" aria-label="Text alignment">
			<ToggleGroupItem value="left" aria-label="Align left">
				Left
			</ToggleGroupItem>
			<ToggleGroupItem value="center" aria-label="Align center">
				Center
			</ToggleGroupItem>
			<ToggleGroupItem value="right" aria-label="Align right">
				Right
			</ToggleGroupItem>
		</ToggleGroup>
	),
};

makeLiveEditStory(Group, {
	availableImports,
	code: `
import React from "react";
import { ToggleGroup, ToggleGroupItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <ToggleGroup type="single" defaultValue="left" aria-label="Text alignment">
      <ToggleGroupItem value="left" aria-label="Align left">
        Left
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        Center
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        Right
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
`.trim(),
});
