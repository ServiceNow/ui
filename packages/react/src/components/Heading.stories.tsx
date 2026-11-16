import type { Meta, StoryObj } from "@storybook/react";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Heading } from "./Heading";

const meta = {
	title: "Components/Primitives/Heading",
	component: Heading,
	parameters: { layout: "padded" },
} satisfies Meta<typeof Heading>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { children: "Page title" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Heading } from "@servicenow/nui-react";

export default function Story() {
  return <Heading>Page title</Heading>;
}
`.trim(),
});

export const AllLevels: Story = {
	render: () => (
		<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
			<Heading level={1}>Heading level 1</Heading>
			<Heading level={2}>Heading level 2</Heading>
			<Heading level={3}>Heading level 3</Heading>
			<Heading level={4}>Heading level 4</Heading>
			<Heading level={5}>Heading level 5</Heading>
			<Heading level={6}>Heading level 6</Heading>
		</div>
	),
};

makeLiveEditStory(AllLevels, {
	availableImports,
	code: `
import React from "react";
import { Heading } from "@servicenow/nui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <Heading level={1}>Heading level 1</Heading>
      <Heading level={2}>Heading level 2</Heading>
      <Heading level={3}>Heading level 3</Heading>
      <Heading level={4}>Heading level 4</Heading>
      <Heading level={5}>Heading level 5</Heading>
      <Heading level={6}>Heading level 6</Heading>
    </div>
  );
}
`.trim(),
});
