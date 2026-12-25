import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Stat } from "./Stat";

const meta = {
	title: "Components/Base/Stat",
	component: Stat,
	parameters: { layout: "centered" },
} satisfies Meta<typeof Stat>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { value: 12, label: "available" },
	tags: ["interaction"],
	play: async ({ canvasElement }) => {
		const stat = canvasElement.querySelector<HTMLElement>(".ds-stat");
		await expect(stat).not.toBeNull();
		await expect(stat?.innerText).toBe("12 available");
	},
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Stat } from "@servicenow/ui-react";

export default function Story() {
  return <Stat value={12} label="available" />;
}
`.trim(),
});

export const SummaryRow: Story = {
	args: { value: 12, label: "available" },
	render: () => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
			<Stat tone="positive" value={12} label="available" />
			<Stat tone="accent" value={3} label="booked today" />
			<Stat tone="caution" value={2} label="reserved" />
			<Stat tone="negative" value={1} label="out of service" />
			<Stat value={18} label="desks" />
		</div>
	),
};

makeLiveEditStory(SummaryRow, {
	availableImports,
	code: `
import React from "react";
import { Stat } from "@servicenow/ui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <Stat tone="positive" value={12} label="available" />
      <Stat tone="accent" value={3} label="booked today" />
      <Stat tone="caution" value={2} label="reserved" />
      <Stat tone="negative" value={1} label="out of service" />
      <Stat value={18} label="desks" />
    </div>
  );
}
`.trim(),
});
