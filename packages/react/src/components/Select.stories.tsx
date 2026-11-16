import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectSeparator,
	SelectTrigger,
	SelectValue,
} from "./Select";

const meta = {
	title: "Components/Primitives/Select",
	component: Select,
	parameters: { layout: "centered" },
	argTypes: {
		onValueChange: { action: "valueChanged" },
	},
	args: { onValueChange: fn() },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

export const Default: Story = {
	args: { defaultValue: "medium" },
	render: (args) => (
		<Select {...args}>
			<SelectTrigger style={{ width: 200 }}>
				<SelectValue placeholder="Select a priority" />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value="low">Low</SelectItem>
				<SelectItem value="medium">Medium</SelectItem>
				<SelectItem value="high">High</SelectItem>
				<SelectItem value="critical">Critical</SelectItem>
			</SelectContent>
		</Select>
	),
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <Select defaultValue="medium">
      <SelectTrigger style={{ width: 200 }}>
        <SelectValue placeholder="Select a priority" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="low">Low</SelectItem>
        <SelectItem value="medium">Medium</SelectItem>
        <SelectItem value="high">High</SelectItem>
        <SelectItem value="critical">Critical</SelectItem>
      </SelectContent>
    </Select>
  );
}
`.trim(),
});

export const WithGroupsAndLabels: Story = {
	render: (args) => (
		<Select {...args}>
			<SelectTrigger style={{ width: 220 }}>
				<SelectValue placeholder="Select an assignee" />
			</SelectTrigger>
			<SelectContent>
				<SelectGroup>
					<SelectLabel>Engineering</SelectLabel>
					<SelectItem value="john">John Doe</SelectItem>
					<SelectItem value="beth">Beth Anglin</SelectItem>
				</SelectGroup>
				<SelectSeparator />
				<SelectGroup>
					<SelectLabel>Support</SelectLabel>
					<SelectItem value="fred">Fred Luddy</SelectItem>
				</SelectGroup>
			</SelectContent>
		</Select>
	),
};

makeLiveEditStory(WithGroupsAndLabels, {
	availableImports,
	code: `
import React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
  SelectSeparator,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <Select>
      <SelectTrigger style={{ width: 220 }}>
        <SelectValue placeholder="Select an assignee" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Engineering</SelectLabel>
          <SelectItem value="john">John Doe</SelectItem>
          <SelectItem value="beth">Beth Anglin</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Support</SelectLabel>
          <SelectItem value="fred">Fred Luddy</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
`.trim(),
});

export const WithDisabledItem: Story = {
	args: { defaultValue: "new" },
	render: (args) => (
		<Select {...args}>
			<SelectTrigger style={{ width: 200 }}>
				<SelectValue placeholder="Select a state" />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value="new">New</SelectItem>
				<SelectItem value="in-progress">In Progress</SelectItem>
				<SelectItem value="resolved" disabled>
					Resolved (locked)
				</SelectItem>
			</SelectContent>
		</Select>
	),
};

makeLiveEditStory(WithDisabledItem, {
	availableImports,
	code: `
import React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <Select defaultValue="new">
      <SelectTrigger style={{ width: 200 }}>
        <SelectValue placeholder="Select a state" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="new">New</SelectItem>
        <SelectItem value="in-progress">In Progress</SelectItem>
        <SelectItem value="resolved" disabled>
          Resolved (locked)
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
`.trim(),
});

export const DisabledSelect: Story = {
	args: { defaultValue: "medium", disabled: true },
	render: (args) => (
		<Select {...args}>
			<SelectTrigger style={{ width: 200 }}>
				<SelectValue placeholder="Select a priority" />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value="low">Low</SelectItem>
				<SelectItem value="medium">Medium</SelectItem>
				<SelectItem value="high">High</SelectItem>
			</SelectContent>
		</Select>
	),
};

makeLiveEditStory(DisabledSelect, {
	availableImports,
	code: `
import React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <Select defaultValue="medium" disabled>
      <SelectTrigger style={{ width: 200 }}>
        <SelectValue placeholder="Select a priority" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="low">Low</SelectItem>
        <SelectItem value="medium">Medium</SelectItem>
        <SelectItem value="high">High</SelectItem>
      </SelectContent>
    </Select>
  );
}
`.trim(),
});

const SELECT_SIZES = ["xs", "sm", "md", "lg"] as const;

export const Sizes: Story = {
	args: { defaultValue: "medium" },
	render: (args) => (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			{SELECT_SIZES.map((size) => (
				<Select key={size} {...args}>
					<SelectTrigger
						size={size}
						style={{ width: 200 }}
						aria-label={`${size} select`}
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="low">Low</SelectItem>
						<SelectItem value="medium">Medium</SelectItem>
						<SelectItem value="high">High</SelectItem>
					</SelectContent>
				</Select>
			))}
		</div>
	),
};

makeLiveEditStory(Sizes, {
	availableImports,
	code: `
import React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@servicenow/nui-react";

export default function Story() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <Select key={size} defaultValue="medium">
          <SelectTrigger
            size={size}
            style={{ width: 200 }}
            aria-label={\`\${size} select\`}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
      ))}
    </div>
  );
}
`.trim(),
});
