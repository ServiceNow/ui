import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { RadioGroup, RadioGroupItem } from "./RadioGroup";

const meta = {
	title: "Components/Primitives/RadioGroup",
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
			<RadioGroupItem value="low" label="Low" />
			<RadioGroupItem value="medium" label="Medium" />
			<RadioGroupItem value="high" label="High" />
		</RadioGroup>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioGroupItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="medium">
      <RadioGroupItem value="low" label="Low" />
      <RadioGroupItem value="medium" label="Medium" />
      <RadioGroupItem value="high" label="High" />
    </RadioGroup>
  );
}
`.trim(),
});

export const Horizontal: Story = {
	args: { defaultValue: "medium", orientation: "horizontal" },
	render: (args) => (
		<RadioGroup {...args}>
			<RadioGroupItem value="low" label="Low" />
			<RadioGroupItem value="medium" label="Medium" />
			<RadioGroupItem value="high" label="High" />
		</RadioGroup>
	),
};

makeLiveEditStory(Horizontal, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioGroupItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="medium" orientation="horizontal">
      <RadioGroupItem value="low" label="Low" />
      <RadioGroupItem value="medium" label="Medium" />
      <RadioGroupItem value="high" label="High" />
    </RadioGroup>
  );
}
`.trim(),
});

export const WithDisabledItem: Story = {
	args: { defaultValue: "new" },
	render: (args) => (
		<RadioGroup {...args}>
			<RadioGroupItem value="new" label="New" />
			<RadioGroupItem value="in-progress" label="In Progress" />
			<RadioGroupItem value="resolved" label="Resolved (locked)" disabled />
		</RadioGroup>
	),
};

makeLiveEditStory(WithDisabledItem, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioGroupItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="new">
      <RadioGroupItem value="new" label="New" />
      <RadioGroupItem value="in-progress" label="In Progress" />
      <RadioGroupItem value="resolved" label="Resolved (locked)" disabled />
    </RadioGroup>
  );
}
`.trim(),
});

export const DisabledGroup: Story = {
	args: { defaultValue: "medium", disabled: true },
	render: (args) => (
		<RadioGroup {...args}>
			<RadioGroupItem value="low" label="Low" />
			<RadioGroupItem value="medium" label="Medium" />
			<RadioGroupItem value="high" label="High" />
		</RadioGroup>
	),
};

makeLiveEditStory(DisabledGroup, {
	availableImports,
	code: `
import React from "react";
import { RadioGroup, RadioGroupItem } from "@servicenow/react-components";

export default function Story() {
  return (
    <RadioGroup defaultValue="medium" disabled>
      <RadioGroupItem value="low" label="Low" />
      <RadioGroupItem value="medium" label="Medium" />
      <RadioGroupItem value="high" label="High" />
    </RadioGroup>
  );
}
`.trim(),
});
