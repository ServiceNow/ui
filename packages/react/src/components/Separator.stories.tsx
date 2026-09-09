import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Separator } from "./Separator";

const meta = {
	title: "Components/Primitives/Separator",
	component: Separator,
	parameters: { layout: "centered" },
} satisfies Meta<typeof Separator>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Horizontal: Story = {
	render: () => (
		<div style={{ width: 320 }}>
			<p>Section one content goes here.</p>
			<Separator style={{ margin: "12px 0" }} />
			<p>Section two content goes here.</p>
		</div>
	),
};

makeLiveEditStory(Horizontal, {
	availableImports,
	code: `
import React from "react";
import { Separator } from "@servicenow/react-components";

export default function Story() {
  return (
    <div style={{ width: 320 }}>
      <p>Section one content goes here.</p>
      <Separator style={{ margin: "12px 0" }} />
      <p>Section two content goes here.</p>
    </div>
  );
}
`.trim(),
});

export const Vertical: Story = {
	render: () => (
		<div style={{ display: "flex", alignItems: "center", height: 24, gap: 12 }}>
			<span>Profile</span>
			<Separator orientation="vertical" />
			<span>Settings</span>
			<Separator orientation="vertical" />
			<span>Sign out</span>
		</div>
	),
};

makeLiveEditStory(Vertical, {
	availableImports,
	code: `
import React from "react";
import { Separator } from "@servicenow/react-components";

export default function Story() {
  return (
    <div style={{ display: "flex", alignItems: "center", height: 24, gap: 12 }}>
      <span>Profile</span>
      <Separator orientation="vertical" />
      <span>Settings</span>
      <Separator orientation="vertical" />
      <span>Sign out</span>
    </div>
  );
}
`.trim(),
});

export const Decorative: Story = {
	render: () => (
		<div style={{ width: 320 }}>
			<h3 style={{ margin: 0 }}>Card title</h3>
			{/* decorative removes the separator from the accessibility tree —
			 use it when the surrounding markup already conveys the grouping. */}
			<Separator decorative style={{ margin: "12px 0" }} />
			<p>Supporting content that's already grouped under the heading above.</p>
		</div>
	),
};

makeLiveEditStory(Decorative, {
	availableImports,
	code: `
import React from "react";
import { Separator } from "@servicenow/react-components";

// decorative removes the separator from the accessibility tree — use it when
// the surrounding markup already conveys the grouping.
export default function Story() {
  return (
    <div style={{ width: 320 }}>
      <h3 style={{ margin: 0 }}>Card title</h3>
      <Separator decorative style={{ margin: "12px 0" }} />
      <p>Supporting content that's already grouped under the heading above.</p>
    </div>
  );
}
`.trim(),
});
