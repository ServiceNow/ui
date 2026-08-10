import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import { makeLiveEditStory } from "storybook-addon-code-editor";
import { baseAvailableImports } from "../stories/live-edit-imports";
import { Button } from "./Button";

const meta = {
	title: "Button",
	component: Button,
	parameters: { layout: "centered" },
	args: { onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

const availableImports = baseAvailableImports();

function PlusIcon() {
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
		>
			<path
				d="M8 2v12M2 8h12"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	);
}

function ChevronIcon() {
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
		>
			<path
				d="M5 3l5 5-5 5"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export const Default: Story = {
	args: { children: "Click me" },
};

makeLiveEditStory(Default, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button>Click me</Button>;
}
`.trim(),
});

export const Secondary: Story = {
	args: { variant: "secondary", children: "Secondary" },
};

makeLiveEditStory(Secondary, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button variant="secondary">Secondary</Button>;
}
`.trim(),
});

export const Danger: Story = {
	args: { variant: "danger", children: "Delete" },
};

makeLiveEditStory(Danger, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button variant="danger">Delete</Button>;
}
`.trim(),
});

export const Small: Story = {
	args: { size: "sm", children: "Small button" },
};

makeLiveEditStory(Small, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button size="sm">Small button</Button>;
}
`.trim(),
});

export const Disabled: Story = {
	args: { disabled: true, children: "Can't click me" },
};

makeLiveEditStory(Disabled, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/react-components";

export default function Story() {
  return <Button disabled>Can't click me</Button>;
}
`.trim(),
});

export const WithIcons: Story = {
	args: {
		children: "Next",
		leadingIcon: <PlusIcon />,
		trailingIcon: <ChevronIcon />,
	},
};

makeLiveEditStory(WithIcons, {
	availableImports,
	code: `
import React from "react";
import { Button } from "@servicenow/react-components";

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M5 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Story() {
  return (
    <Button leadingIcon={<PlusIcon />} trailingIcon={<ChevronIcon />}>
      Next
    </Button>
  );
}
`.trim(),
});
