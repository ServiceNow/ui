import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Legend, LegendItem } from "./Legend";

const meta = {
	title: "Components/Base/Legend",
	component: Legend,
	parameters: { layout: "padded" },
} satisfies Meta<typeof Legend>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	render: () => (
		<Legend aria-label="Desk status">
			<LegendItem color="var(--ds-color-positive-7)">Available</LegendItem>
			<LegendItem color="var(--ds-color-negative-7)">Booked</LegendItem>
			<LegendItem color="var(--ds-color-accent-5)">Mine</LegendItem>
			<LegendItem color="var(--ds-color-neutral-5)">Out of service</LegendItem>
		</Legend>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Legend, LegendItem } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Legend aria-label="Desk status">
      <LegendItem color="var(--ds-color-positive-7)">Available</LegendItem>
      <LegendItem color="var(--ds-color-negative-7)">Booked</LegendItem>
      <LegendItem color="var(--ds-color-accent-5)">Mine</LegendItem>
      <LegendItem color="var(--ds-color-neutral-5)">Out of service</LegendItem>
    </Legend>
  );
}
`.trim(),
});

export const Vertical: Story = {
	render: () => (
		<Legend orientation="vertical" aria-label="Incidents by priority">
			<LegendItem color="var(--ds-color-negative-7)">1 - Critical</LegendItem>
			<LegendItem color="var(--ds-color-caution-7)">2 - High</LegendItem>
			<LegendItem color="var(--ds-color-accent-5)">3 - Moderate</LegendItem>
			<LegendItem color="var(--ds-color-neutral-5)">4 - Low</LegendItem>
		</Legend>
	),
};

makeLiveEditStory(Vertical, {
	availableImports,
	code: `
import React from "react";
import { Legend, LegendItem } from "@servicenow/ui-react";

export default function Story() {
  return (
    <Legend orientation="vertical" aria-label="Incidents by priority">
      <LegendItem color="var(--ds-color-negative-7)">1 - Critical</LegendItem>
      <LegendItem color="var(--ds-color-caution-7)">2 - High</LegendItem>
      <LegendItem color="var(--ds-color-accent-5)">3 - Moderate</LegendItem>
      <LegendItem color="var(--ds-color-neutral-5)">4 - Low</LegendItem>
    </Legend>
  );
}
`.trim(),
});
