import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { RadioGroup, RadioItem } from "./RadioGroup";

const meta = {
	title: "RadioGroup",
	component: RadioGroup,
	parameters: { layout: "centered" },
	argTypes: {
		onValueChange: { action: "valueChanged" },
	},
	args: { onValueChange: fn() },
} satisfies Meta<typeof RadioGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { defaultValue: "medium" },
	render: (args) => (
		<RadioGroup {...args}>
			<RadioItem value="low" label="Low" />
			<RadioItem value="medium" label="Medium" />
			<RadioItem value="high" label="High" />
		</RadioGroup>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="medium">
      <RadioItem value="low" label="Low" />
      <RadioItem value="medium" label="Medium" />
      <RadioItem value="high" label="High" />
    </RadioGroup>
  );
}
`.trim(),
});

export const Horizontal: Story = {
	args: { defaultValue: "medium", orientation: "horizontal" },
	render: (args) => (
		<RadioGroup {...args}>
			<RadioItem value="low" label="Low" />
			<RadioItem value="medium" label="Medium" />
			<RadioItem value="high" label="High" />
		</RadioGroup>
	),
};

makeLiveEditStory(Horizontal, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="medium" orientation="horizontal">
      <RadioItem value="low" label="Low" />
      <RadioItem value="medium" label="Medium" />
      <RadioItem value="high" label="High" />
    </RadioGroup>
  );
}
`.trim(),
});

export const WithDisabledItem: Story = {
	args: { defaultValue: "new" },
	render: (args) => (
		<RadioGroup {...args}>
			<RadioItem value="new" label="New" />
			<RadioItem value="in-progress" label="In Progress" />
			<RadioItem value="resolved" label="Resolved (locked)" disabled />
		</RadioGroup>
	),
};

makeLiveEditStory(WithDisabledItem, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="new">
      <RadioItem value="new" label="New" />
      <RadioItem value="in-progress" label="In Progress" />
      <RadioItem value="resolved" label="Resolved (locked)" disabled />
    </RadioGroup>
  );
}
`.trim(),
});

export const DisabledGroup: Story = {
	args: { defaultValue: "medium", disabled: true },
	render: (args) => (
		<RadioGroup {...args}>
			<RadioItem value="low" label="Low" />
			<RadioItem value="medium" label="Medium" />
			<RadioItem value="high" label="High" />
		</RadioGroup>
	),
};

makeLiveEditStory(DisabledGroup, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="medium" disabled>
      <RadioItem value="low" label="Low" />
      <RadioItem value="medium" label="Medium" />
      <RadioItem value="high" label="High" />
    </RadioGroup>
  );
}
`.trim(),
});
