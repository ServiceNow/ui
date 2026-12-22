import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { DescriptionList, DescriptionListItem } from "./DescriptionList";

const meta = {
	title: "Components/Base/DescriptionList",
	component: DescriptionList,
	parameters: { layout: "centered" },
} satisfies Meta<typeof DescriptionList>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

const items = (
	<>
		<DescriptionListItem label="Floor">2</DescriptionListItem>
		<DescriptionListItem label="Zone">North</DescriptionListItem>
		<DescriptionListItem label="Features">
			Monitor, standing desk
		</DescriptionListItem>
		<DescriptionListItem label="Booked by" />
	</>
);

export const Horizontal: Story = {
	render: () => (
		<div style={{ width: 320 }}>
			<DescriptionList>{items}</DescriptionList>
		</div>
	),
};

makeLiveEditStory(Horizontal, {
	availableImports,
	code: `
import React from "react";
import { DescriptionList, DescriptionListItem } from "@servicenow/ui-react";

export default function Story() {
  return (
    <div style={{ width: 320 }}>
      <DescriptionList>
        <DescriptionListItem label="Floor">2</DescriptionListItem>
        <DescriptionListItem label="Zone">North</DescriptionListItem>
        <DescriptionListItem label="Features">Monitor, standing desk</DescriptionListItem>
        <DescriptionListItem label="Booked by" />
      </DescriptionList>
    </div>
  );
}
`.trim(),
});

export const Stacked: Story = {
	render: () => (
		<div style={{ width: 240 }}>
			<DescriptionList layout="stacked">{items}</DescriptionList>
		</div>
	),
};

makeLiveEditStory(Stacked, {
	availableImports,
	code: `
import React from "react";
import { DescriptionList, DescriptionListItem } from "@servicenow/ui-react";

export default function Story() {
  return (
    <div style={{ width: 240 }}>
      <DescriptionList layout="stacked">
        <DescriptionListItem label="Floor">2</DescriptionListItem>
        <DescriptionListItem label="Zone">North</DescriptionListItem>
        <DescriptionListItem label="Features">Monitor, standing desk</DescriptionListItem>
        <DescriptionListItem label="Booked by" />
      </DescriptionList>
    </div>
  );
}
`.trim(),
});
